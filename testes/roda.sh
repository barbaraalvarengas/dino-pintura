#!/bin/bash
# Roda todos os testes (precisa de playwright + chromium). Uso: bash testes/roda.sh   |   só alguns: bash testes/roda.sh som casa
# Trabalha em uma pasta temporária: as fotos das telas e os registros ficam lá, não no projeto.
export DINO=$(cd "$(dirname "$0")/.." && pwd); S=$(mktemp -d); cp "$DINO"/testes/*.cjs "$S"
mkdir -p "$S/old" && git -C "$DINO" archive 0c0b835 docs | tar -x -C "$S/old"   # versão antiga, para o teste de atualização
git -C "$DINO" show 5930608:docs/index.html > "$S/velha.html"                       # última versão antes da limpeza geral
(cd "$DINO" && node build.cjs); node "$S/servidor.cjs" & SRV=$!; sleep .4; RUIM=0
lote() { P=; for t in "$@"; do timeout 110 node "$S/${t%%:*}.cjs" $(echo "$t" | cut -s -d: -f2- | tr : ' ') > "$S/${t//:/-}.log" 2>&1 & P="$P $!=$t"; done
  for x in $P; do if wait ${x%%=*}; then echo "ok    ${x#*=}"; else RUIM=1; echo "FALHA ${x#*=}"; tail -n 4 "$S/$(echo ${x#*=} | tr : -).log"; fi; done; }
if [ $# -gt 0 ]; then lote "$@"; else
  lote casa trinta nomes som ovao album; lote lapis nasce dentro zera quebra:1180:820 quebra:820:1180; lote contas mem words test touch upd leak; lote cabe geral ladrao espiada maquina nivelq raros balao inicio ingles; lote bicho:1194:802:rex3 bicho:820:1148:plesio3 bicho:744:1101:trice3 bicho:1024:700:braquio3; lote loja:1194:802:rex3:a loja:1194:802:trice3:b loja:820:1148:braquio3:a loja:820:1148:rex3:b; lote loja:744:1101:ptero3:a loja:744:1101:plesio3:b loja:1024:700:estego3:a loja:1024:700:anquilo3:b; lote loja:1194:802:rex3:c loja:744:1101:plesio3:c loja:1024:700:anquilo3:c loja:820:1148:trice3:c loja:1194:802:rex3:d; lote loja:1194:802:rex3:e loja:744:1101:rex3:e loja:1024:700:rex3:e
fi
kill $SRV; echo "telas e registros em $S"; exit $RUIM
