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

## Recuperar o progresso

O progresso fica guardado no browser. Se se perder (outro aparelho, separador privado, ou o Safari apagar os dados ao fim de 7 dias sem visitas), a criança pode escrever o código do cartão (os 4 algarismos) em "Recupera o teu processo" e volta ao ecrã final com a contagem e a última mensagem. Sempre que mudares os algarismos, volta a correr `node tools/gerar.mjs`.
