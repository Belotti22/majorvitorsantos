# Aplicação do manual de marca no portal

Base: Manual de Identidade Visual do Vereador Major Vitor Santos (v1.0, nov/2026).

## Cores (tokens em `src/app/globals.css`)

| Token | Hex | Uso no site |
| --- | --- | --- |
| `azul` | #113B62 | Cor dominante: cabeçalho, heróis, títulos, botões principais |
| `gelo` / branco | #F4F6F9 / #FFFFFF | Fundos de seção e cartões |
| `verde` | #1E8A4C | Faixa do rodapé, barras de gráfico, marcadores |
| `verde-700` | #17703D | **Adaptação de acessibilidade**: texto verde pequeno e botões verdes. O verde original tem contraste 4,37:1 sobre branco, abaixo do mínimo WCAG AA (4,5:1) para texto pequeno |
| `amarelo` | #F2C230 | Destaques: palavra-chave do título, fios, CTA principal sobre azul, foco do teclado. Nunca como texto sobre branco |
| `linha` / `cinza` / `grafite` | #D9DCE0 / #62676D / #25282C | Bordas, textos de apoio, texto corrido |

Sem degradês, brilhos, 3D, azuis claros, roxo ou rosa. Sombras de cartão leves.

## Tipografia

Anton (caixa-alta) para nomes de página e números de destaque; Montserrat para todo o resto. Carregadas por `next/font` (auto-hospedadas, sem requisição ao Google no navegador).

## Elementos

- **Malha Aspa** (`.malha`): X diagonais a ~5% de opacidade, só sobre azul.
- **Fio amarelo** sob heróis; **faixa ondulada amarela sobre verde** como assinatura no rodapé.
- **Marcadores quadrados amarelos** (`.marcador`) nas listas.
- **Logo oficial** em versão negativa (`public/img/logo-oficial.png`), sempre sobre azul, sem recolorir ou redesenhar. A versão positiva ainda não existe; por isso a logo não aparece sobre fundo claro.

## Fotos

Somente fotos reais dos recortes oficiais. Expressão séria na home (tema segurança e prestação de contas) e na página de biografia de braços cruzados. Fotos de polo de corpo inteiro não são usadas. Nenhuma imagem gerada por IA.

## Conteúdo

Tom institucional e objetivo, sempre com fonte. Diferenciação explícita entre apresentado, aprovado, vetado e lei. Sem pedido de voto, sem símbolos militares, sem ataque à Prefeitura; o papel do Executivo é sempre separado do papel do vereador.
