# Recrutamento de Detectives

Página estática com 4 enigmas: cada resposta certa revela um algarismo do código final e as instruções para o enigma seguinte.

As respostas **não** ficam no site. Cada resposta é a chave que decifra o algarismo e as instruções (AES-GCM + PBKDF2), por isso não aparecem no código-fonte.

## Pôr as respostas verdadeiras

1. Copia `respostas.exemplo.json` para `respostas.json` (este ficheiro está no `.gitignore` e nunca vai para o GitHub).
2. Preenche títulos, respostas aceites (podes pôr várias variantes), algarismos e instruções. Maiúsculas, acentos e pontuação são ignorados.
3. Gera os dados cifrados:

   ```bash
   node tools/gerar.mjs
   ```

4. Faz commit e push de `js/enigmas.js`.

## Identidade visual

- Logo: `assets/logo.png`
- Cores e fontes: variáveis no topo de `style.css`
