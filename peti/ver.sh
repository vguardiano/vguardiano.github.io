#!/usr/bin/env bash
# Sobe um servidor local para os protótipos do PETI e abre o navegador.
# Uso: ./ver.sh [1|2|3|4|5|6|todos] [porta]
#   ./ver.sh          -> modelo 1 na porta 8000
#   ./ver.sh 6        -> modelo 6 (o mais completo)
#   ./ver.sh todos    -> galeria com os seis modelos
#   ./ver.sh 1 8080   -> modelo 1 na porta 8080
# Para parar: Ctrl+C.
set -euo pipefail

PASTA="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODELO="${1:-1}"
PORTA="${2:-8000}"

case "$MODELO" in
  -h|--help) sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
  1|2|3|4|5|6) CAMINHO="modelo-$MODELO/" ;;
  todos) CAMINHO="" ;;
  *) echo "Erro: modelo '$MODELO' não existe. Use 1, 2, 3, 4, 5, 6 ou todos." >&2; exit 1 ;;
esac

if [ -n "$CAMINHO" ] && [ ! -f "$PASTA/${CAMINHO}index.html" ]; then
  echo "Erro: não achei $PASTA/${CAMINHO}index.html." >&2
  exit 1
fi

if ! [[ "$PORTA" =~ ^[0-9]+$ ]]; then
  echo "Erro: porta '$PORTA' inválida. Use um número, por exemplo 8000." >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Erro: python3 não encontrado. Instale com: sudo apt install python3" >&2
  exit 1
fi

if (exec 3<>"/dev/tcp/127.0.0.1/$PORTA") 2>/dev/null; then
  echo "Erro: a porta $PORTA já está em uso. Tente outra: ./ver.sh $MODELO $((PORTA + 1))" >&2
  exit 1
fi

URL="http://localhost:$PORTA/$CAMINHO"

python3 -m http.server "$PORTA" --bind 127.0.0.1 --directory "$PASTA" >/dev/null 2>&1 &
SERVIDOR=$!
parar() { trap - EXIT INT TERM; kill "$SERVIDOR" 2>/dev/null; echo; echo "Servidor parado."; }
trap parar EXIT
trap 'parar; exit 0' INT TERM

# Espera o servidor responder (até ~3 s) antes de abrir o navegador.
for _ in $(seq 30); do
  if (exec 3<>"/dev/tcp/127.0.0.1/$PORTA") 2>/dev/null; then break; fi
  if ! kill -0 "$SERVIDOR" 2>/dev/null; then
    echo "Erro: o servidor não conseguiu iniciar na porta $PORTA." >&2
    exit 1
  fi
  sleep 0.1
done

echo "Protótipo em: $URL"
echo "Ctrl+Shift+R no navegador recarrega sem cache. Ctrl+C aqui para parar."

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 || echo "Aviso: não consegui abrir o navegador. Abra o endereço acima à mão."
else
  echo "Aviso: xdg-open não encontrado. Abra o endereço acima à mão."
fi

wait "$SERVIDOR"
