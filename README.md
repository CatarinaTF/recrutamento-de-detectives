# Recrutamento de Detectives

Página estática com 4 enigmas: cada resposta certa revela um algarismo do código final e as instruções para o enigma seguinte.

As respostas **não** ficam no site. Cada resposta é a chave que decifra o algarismo e as instruções (AES-GCM + PBKDF2), por isso não aparecem no código-fonte.

## Pôr as respostas verdadeiras

1. Copia `respostas.exemplo.json` para `respostas.json` (este ficheiro está no `.gitignore` e nunca vai para o GitHub).
2. Preenche, para cada processo:
   - `titulo` e `texto` (o enunciado que aparece na página; pode ser uma lista de parágrafos);
   - `palavras`: número de caixas de resposta (0 = uma caixa livre para uma frase);
   - `numeros`: `true` se as caixas são para números; `digitos`: `true` para um só algarismo por caixa;
   - `respostas` aceites (podes pôr várias variantes; maiúsculas, acentos e pontuação são ignorados);
   - `algarismo` e `instrucoes` (só aparecem depois da resposta certa).
3. Gera os dados cifrados:

   ```bash
   node tools/gerar.mjs
   ```

4. Faz commit e push de `js/enigmas.js`.

## Identidade visual

- Logo: `assets/logo.svg`
- Cores e fontes: variáveis no topo de `style.css`
