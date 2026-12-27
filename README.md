# Family Pages

Álbum digital de cromos de família, feito com HTML, CSS e JavaScript puro.

## Funcionalidades atuais

- Criar, editar e eliminar cromos.
- Adicionar fotografia, nome, alcunha, aniversário, curiosidade, frase típica, talento e superpoder.
- Pesquisa e filtros por categoria.
- Vista detalhada de cada cromo.
- Layout responsivo para telemóvel e computador.
- Persistência local no navegador através de `localStorage`.

## Publicação no GitHub Pages

O workflow em `.github/workflows/pages.yml` publica automaticamente o conteúdo da raiz sempre que há alterações na branch `main`.

Na primeira utilização, confirma em **Settings → Pages** que a origem de publicação está configurada como **GitHub Actions**.

URL prevista: https://nunoandraderocha.github.io/FamilyPages/

## Nota sobre os dados

Esta primeira versão é um protótipo estático: os cromos e fotografias ficam guardados no navegador/dispositivo onde são criados. Ainda não existe sincronização entre familiares ou dispositivos. Para uma coleção partilhada será necessário acrescentar uma camada de dados e autenticação.
