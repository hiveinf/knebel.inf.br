# Uma entrada HTTPS para o site

## Diagnóstico

Em 12/12/2026, as três entradas HTTP sem `www` responderam 200. O endereço
HTTP com `www` redirecionou para o domínio principal ainda em HTTP. As versões
HTTPS funcionaram. O GitHub Pages identificou o proxy Cloudflare e informou
`https_enforced: false` e `is_https_eligible: false` para a configuração observada.
Se a hospedagem mudar, reavaliar a
[opção de HTTPS do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

O arquivo [https.json](../infra/cloudflare/https.json) descreve uma
[Single Redirect](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-api/).
O filtro considera a [conexão do visitante](https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/ssl/)
e se aplica somente a HTTP em `knebel.inf.br` e `www.knebel.inf.br`. O destino
usa a origem fixa `https://knebel.inf.br`, preserva o caminho e mantém os
parâmetros de campanha. A regra não trata outros subdomínios, não muda o DNS
e não altera a configuração de TLS entre o proxy e a origem.

## Conferir sem alterar a zona

Com Node 24 e as dependências instaladas, rodar `npm run verificar:https`.
O comando independe de `dist/`. Faz 12 leituras, sem executar JavaScript nem
seguir os destinos recebidos. A conferência completa de publicação inclui
esses mesmos testes.

| Entrada na raiz, em `/pt/` e em `/en/` | Resposta esperada |
| --- | --- |
| `https://knebel.inf.br` | 200, sem redirecionamento |
| `http://knebel.inf.br` | 301 ou 308 para a mesma URL em HTTPS |
| `https://www.knebel.inf.br` | 301 ou 308 para o domínio principal em HTTPS |
| `http://www.knebel.inf.br` | 301 ou 308 para o domínio principal em HTTPS, em até duas etapas |

Os testes de idioma usam os três parâmetros UTM. O teste em inglês inclui também
um valor com barra codificada. Qualquer divergência produz código de saída 1.
O teste confere cada etapa possível separadamente. Se a segunda etapa falhar,
o relatório aponta o endereço intermediário.

## Aplicar quando houver acesso autorizado ao Cloudflare

1. Confirmar a zona, os dois hosts com proxy, o funcionamento do HTTPS e as
   regras anteriores. Guardar a configuração e a ordem atuais. Se o diagnóstico
   já passar, evitar uma segunda regra. Verificar também se a referência
   `knebel_site_http_to_https` já existe.
2. Na fase `http_request_dynamic_redirect`, revisar prioridades e exceções.
   Se o conjunto de regras já existe, usar a operação de
   [adicionar uma regra](https://developers.cloudflare.com/ruleset-engine/rulesets-api/add-rule/)
   com o corpo do arquivo. O endpoint é
   `POST /zones/{zone_id}/rulesets/{ruleset_id}/rules`. Preservar as demais
   regras e não substituir a lista inteira.
3. Somente se a fase ainda não tiver um conjunto, criá-lo com
   `POST /zones/{zone_id}/rulesets`. O comando local abaixo monta o corpo
   dessa operação sem enviar dados ao provedor.

   ```sh
   node --input-type=module -e '
     import rule from "./infra/cloudflare/https.json" with { type: "json" };
     console.log(JSON.stringify({
       name: "Redirecionamentos do site", kind: "zone",
       phase: "http_request_dynamic_redirect", rules: [rule]
     }, null, 2));
   '
   ```

4. Registrar o ID da regra criada. Rodar `npm run verificar:https` e confirmar
   as 12 respostas. Testar a navegação por idioma e um link de campanha em um
   perfil sem cache.
5. Se houver ciclo, perda de parâmetros ou alteração de outro serviço, desabilitar
   somente a regra nova pelo painel ou
   [removê-la pelo ID](https://developers.cloudflare.com/ruleset-engine/rulesets-api/delete-rule/).
   Repetir a conferência e comparar com o diagnóstico anterior. Respostas 301 já
   armazenadas podem continuar no navegador.

O repositório contém apenas a configuração proposta. O workflow do Pages não
tem credenciais do Cloudflare e não executa operações na zona.
