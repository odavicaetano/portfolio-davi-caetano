// Brincadeiras escondidas nos cases (campo `egg` em projects.js), no espírito dos easter eggs do Google.
// O botão fica na barra do case, ao lado do X, e funciona em qualquer ponto da rolagem.
//   'formigas'  Meu, Formigueiro: uma formiga do jogo por peça (o modelo 2,5D, visto de cima e de lado)
//               chega pelas laterais em diagonais diferentes e leva o conteúdo do case, no tamanho
//               original, para fora da tela. Depois traz tudo de volta.
//   'apito'     RMS Titanic: o timão gira e toca a gravação do apito usada no museu virtual.
// Nada aqui altera o conteúdo: só transformações temporárias, desfeitas no fim.
import { drawAnt } from './ant-art.js';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rr = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// Ícone do botão: a formiga de perfil (vetor detalhado). O corpo e as seis pernas são caminhos separados,
// em dois tripés que alternam o passo, como uma formiga de verdade.
const ANT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="ant-art" fill="currentColor" stroke="none" fill-rule="evenodd"><path class="ant-body" d="M 4.6 7 C 4.2 7.1, 3.7 7.2, 3.5 7.3 C 3.1 7.4, 3.2 7.3, 2.6 7.4 C 1.8 7.5, 1.8 7.5, 1.6 7.5 C 1 7.6, 0.8 7.6, 0.5 7.7 C 0.2 7.8, 0 7.9, 0 8 C -0 8.1, 0.1 8.2, 0.3 8.2 C 0.5 8.2, 0.5 8.2, 2.1 7.9 C 3.5 7.6, 3.7 7.6, 4.4 7.3 C 4.7 7.2, 4.8 7.1, 4.9 7.1 C 5.4 7.1, 5.9 7.6, 6.2 8.1 C 6.2 8.3, 6.3 8.6, 6.3 8.6 C 6.3 8.7, 5.9 9.1, 5.9 9.1 C 5.9 9.1, 5.8 9, 5.7 9 C 5.5 8.8, 5 8.6, 4.7 8.4 C 4.3 8.2, 4 8.1, 3.7 8.1 C 3.3 8.2, 3 8.3, 2.4 8.6 C 2.1 8.8, 1.9 8.9, 1.7 9.2 C 1.2 9.6, 0.9 10.2, 0.9 10.5 C 0.9 10.6, 0.9 10.6, 1.1 10.5 C 1.3 10.4, 1.5 10.3, 1.9 9.8 C 2.9 8.7, 3.2 8.5, 3.8 8.5 C 4.2 8.5, 4.3 8.5, 5.4 9 C 5.6 9.1, 5.8 9.2, 5.8 9.2 C 5.8 9.2, 5.7 9.3, 5.6 9.7 C 5.5 9.9, 5.4 10, 5.2 10 C 5.1 10, 5.1 10.1, 5 10.4 C 4.9 10.6, 4.9 10.7, 4.8 10.8 C 4.8 11, 4.7 11.1, 4.7 11.2 C 4.7 11.4, 4.8 11.6, 5 11.6 C 5.1 11.7, 5.2 11.7, 5.2 11.5 C 5.3 11.4, 5.7 11.2, 6.1 11.1 C 6.3 11.1, 6.4 11.1, 6.7 11.1 C 7.6 11.1, 7.7 11.1, 8.6 10.9 C 8.8 10.9, 8.8 10.9, 8.8 11 C 8.9 11.2, 9 11.4, 9.3 11.7 C 9.5 11.8, 9.6 12, 9.6 12.1 C 9.7 12.3, 9.8 12.7, 9.8 12.7 C 9.8 12.7, 9.6 12.6, 9.3 12.6 C 9.1 12.5, 8.9 12.4, 8.9 12.4 C 8.8 12.3, 8.7 12.3, 8.6 12.4 C 8.6 12.4, 8.6 12.5, 8.6 12.5 C 8.6 12.6, 8.5 12.7, 8.4 12.7 C 8.1 12.8, 7.6 13.1, 7.3 13.4 C 7.2 13.4, 7.1 13.6, 7 13.6 C 6.8 13.8, 6.7 13.8, 6.6 14 C 6.5 14.2, 6.3 14.6, 6.3 14.6 C 6.3 14.6, 6.4 14.6, 6.5 14.6 L 6.7 14.6 6.8 14.5 C 6.9 14.3, 6.9 14.2, 7 14.2 C 7.1 14.2, 7.3 14, 8.1 13.5 C 8.2 13.4, 8.3 13.3, 8.3 13.3 C 8.3 13.3, 8.3 13.5, 8.3 13.8 C 8.1 14.4, 8.1 14.8, 8.1 15.1 L 8.1 15.3 8.2 15.6 C 8.4 16, 8.4 16, 8.5 15.7 C 8.6 15.5, 8.6 15.5, 8.6 15.3 C 8.6 15.2, 8.7 15, 8.7 15 C 8.7 14.7, 8.7 14.2, 8.7 13.8 C 8.8 13.3, 8.7 13.3, 8.9 13.2 C 9.2 13.1, 9.3 13.1, 9.5 13.3 C 9.6 13.4, 10 13.7, 10.1 13.8 C 10.3 13.9, 10.3 13.9, 10.2 13.9 C 10.2 14, 10.2 14.1, 10.1 14.3 C 10 14.5, 10 14.6, 10 14.6 C 10 14.6, 10.1 14.6, 10.2 14.6 L 10.3 14.6 10.4 14.3 C 10.4 14.1, 10.5 14, 10.5 14 C 10.5 14, 10.6 14, 10.7 14 C 11.2 14, 11.3 14, 11.3 13.8 C 11.3 13.6, 11.2 13.5, 10.8 13.3 C 10.7 13.2, 10.5 13.2, 10.5 13.2 C 10.5 13.2, 10.5 13.1, 10.6 13.1 C 10.6 13, 10.6 12.8, 10.6 12.7 C 10.5 12.7, 10.5 12.6, 10.5 12.6 C 10.5 12.6, 10.6 12.6, 10.8 12.7 C 11.2 13, 11.5 13.2, 11.7 13.5 C 11.8 13.7, 11.9 13.8, 12.1 13.8 L 12.3 13.8 12.3 13.8 C 12.3 14.2, 12.6 14.4, 12.9 14.1 C 12.9 14.1, 12.9 14.1, 12.9 14.4 L 12.9 14.6 13.1 14.6 C 13.2 14.6, 13.2 14.6, 13.2 14.6 C 13.2 14.6, 13.2 14.4, 13.1 14.2 L 13.1 13.9 13.2 13.8 C 13.3 13.7, 13.3 13.6, 13.4 13.4 C 13.5 13.3, 13.5 13.2, 13.5 13.2 C 13.5 13.2, 13.5 13.2, 13.5 13.3 C 13.5 13.4, 13.6 13.5, 13.8 13.6 C 13.9 13.6, 14.1 13.6, 14.1 13.6 C 14.2 13.5, 14.2 13.6, 14.3 13.8 C 14.3 13.9, 14.4 14, 14.4 14.1 C 14.9 14.9, 15.9 15.5, 17.2 15.7 C 17.5 15.8, 17.7 15.8, 18.2 15.8 L 18.6 15.8 18.7 15.9 C 18.7 16, 18.7 16, 18.9 15.9 C 19.1 15.9, 19 15.9, 19 15.8 C 19 15.7, 19 15.7, 19.1 15.7 C 19.4 15.7, 19.6 15.6, 19.8 15.4 C 20 15.3, 20.1 15.3, 20.1 15 C 20.1 14, 19.8 13.2, 19 12.3 C 18.9 12.2, 18.8 12.1, 18.8 12 C 18.8 12, 19 11.9, 19.2 11.8 L 19.6 11.5 19.7 11.5 C 19.8 11.8, 20.2 13.4, 20.3 14.2 C 20.4 14.4, 20.4 14.6, 20.4 14.6 C 20.4 14.6, 20.5 14.6, 20.7 14.6 C 20.8 14.6, 20.9 14.6, 20.9 14.6 C 20.9 14.6, 20.8 14.5, 20.8 14.3 C 20.5 13.5, 20.1 12.2, 19.9 11.7 C 19.8 11.3, 19.8 11.2, 19.6 11.1 C 19.5 11, 19.3 11, 19.2 11.1 C 19.1 11.1, 18.5 11.5, 18.4 11.6 C 18.3 11.6, 18.3 11.6, 18.1 11.5 C 18.1 11.4, 17.9 11.3, 17.8 11.2 C 17.1 10.7, 16.2 9.9, 15.3 8.7 C 15 8.3, 14.8 8.2, 14.6 8.2 C 14.5 8.3, 14.4 8.4, 14.2 8.9 C 14.1 9.4, 13.9 9.9, 13.7 11.2 C 13.6 11.6, 13.6 11.9, 13.6 11.9 C 13.6 11.9, 13.6 11.9, 13.5 11.8 C 13.5 11.7, 13.3 11.6, 13.2 11.6 C 13 11.5, 12.9 11.6, 12.8 11.8 C 12.7 12, 12.6 12.2, 12.6 12.4 C 12.5 12.6, 12.5 12.6, 12.5 12.5 C 12.5 12.2, 12.3 11.9, 11.9 11.7 C 11.7 11.6, 11.7 11.6, 11.7 11.5 C 11.7 11.5, 11.6 11.5, 11.7 11.4 C 11.7 11.3, 11.5 10.9, 11.4 10.7 C 11 10.2, 10.2 9.9, 9.5 10 C 9.4 10, 9.3 10, 9.3 10 C 9.3 10, 9.4 10, 9.4 9.8 C 9.5 9.4, 9.4 9.1, 9.2 8.8 C 8.7 8.2, 7.6 8, 6.7 8.4 C 6.6 8.5, 6.6 8.5, 6.6 8.5 C 6.6 8.5, 6.6 8.4, 6.5 8.4 C 6.4 7.9, 6 7.4, 5.5 7.1 C 5.2 7, 4.9 6.9, 4.6 7 M 14.8 8.6 C 14.8 8.6, 14.7 9.5, 14.7 9.6 C 14.6 10, 14.5 10.3, 14.3 11 C 14.2 11.1, 14.1 11.4, 14 11.6 C 14 11.8, 13.9 12.1, 13.9 12.1 C 13.8 12.2, 13.8 12.3, 13.8 12.3 C 13.8 12.3, 13.9 12.3, 13.9 12.3 C 14 12.2, 14.1 12.2, 14.1 12.1 C 14.2 11.6, 14.6 11.2, 15.1 11 C 15.5 10.8, 15.8 10.8, 16.3 10.8 L 16.7 10.8 16.6 10.7 C 16 10.2, 15.5 9.6, 15 8.7 C 14.8 8.6, 14.8 8.5, 14.8 8.6"/><g class="ant-legs"><path class="ant-leg ant-leg-a" style="transform-origin:6.5px 14.5px" d="M 6.2 14.7 C 6.1 15, 6 15.3, 5.8 15.8 C 5.6 16.4, 5.5 16.8, 5.2 17.2 C 5 17.4, 4.8 17.5, 4.6 17.5 C 4.3 17.5, 4.1 17.6, 4 17.7 C 3.9 17.7, 3.8 17.9, 3.8 17.9 C 3.8 18, 3.8 18, 3.9 17.9 C 4.1 17.8, 4.2 17.7, 4.5 17.7 C 5.2 17.6, 5.4 17.5, 5.8 16.6 C 5.9 16.3, 5.9 16.3, 6.1 16.4 C 6.1 16.4, 6.1 16.5, 6.1 16.5 C 6.2 16.6, 6.2 16.6, 6.2 16.5 C 6.2 16.1, 6.3 15.9, 6.6 14.9 C 6.7 14.7, 6.8 14.6, 6.8 14.6 C 6.8 14.6, 6.7 14.5, 6.5 14.5 L 6.3 14.5 6.2 14.7"/><path class="ant-leg ant-leg-b" style="transform-origin:8.2px 15.3px" d="M 8.1 15.3 C 8.1 15.8, 8.1 15.9, 7.9 16.5 C 7.6 17.6, 7.5 17.8, 7.3 17.9 C 7.2 18, 7.1 18, 6.7 18.1 C 6.5 18.1, 6.3 18.1, 6.3 18.1 C 6.3 18.1, 6.5 18.2, 6.6 18.2 C 7.2 18.3, 7.7 18.1, 7.9 17.5 C 8.1 17.2, 8.3 16.4, 8.3 16 L 8.3 15.9 8.5 15.9 C 8.7 15.9, 8.7 15.9, 8.7 15.9 C 8.7 15.7, 8.6 15.5, 8.6 15.5 C 8.6 15.4, 8.6 15.4, 8.6 15.4 C 8.6 15.5, 8.4 15.9, 8.4 15.9 C 8.4 15.9, 8.3 15.8, 8.2 15.6 C 8.1 15.2, 8.1 15.2, 8.1 15.3"/><path class="ant-leg ant-leg-a" style="transform-origin:10.1px 14.5px" d="M 10 14.6 C 10 14.6, 9.9 14.8, 9.8 15.1 C 9.7 15.4, 9.6 15.7, 9.5 15.8 C 9.5 16, 9.4 16.2, 9.3 16.3 C 9.3 16.3, 9.2 16.6, 9.1 16.9 C 9 17.1, 8.9 17.4, 8.9 17.4 L 8.9 17.5 8.7 17.5 C 8.6 17.5, 8.4 17.6, 8.3 17.6 C 8.3 17.7, 8.3 17.7, 8.4 17.7 C 8.5 17.7, 8.6 17.7, 8.7 17.7 C 9.1 17.8, 9.2 17.7, 9.4 17.4 C 9.4 17.3, 9.5 17.1, 9.9 16 C 10 15.4, 10.3 14.7, 10.3 14.7 C 10.3 14.6, 10.3 14.6, 10.3 14.6 C 10.3 14.6, 10.3 14.5, 10.2 14.5 C 10 14.5, 10 14.5, 10 14.6"/><path class="ant-leg ant-leg-b" style="transform-origin:13.1px 14.5px" d="M 12.9 14.6 C 12.9 14.6, 12.9 15, 12.9 15.5 C 12.9 16, 12.9 16.4, 12.9 16.4 C 12.9 16.5, 12.9 16.5, 13 16.5 L 13.1 16.5 13.1 16.5 C 13.1 16.7, 13.3 17.4, 13.3 17.6 C 13.5 18.1, 13.7 18.2, 14.1 18.1 C 14.4 18, 14.6 18, 14.8 18.1 C 14.9 18.2, 14.9 18.1, 14.8 18.1 C 14.6 17.8, 14.3 17.8, 14 17.8 C 13.9 17.9, 13.9 17.9, 13.8 17.8 C 13.7 17.6, 13.5 17.2, 13.4 16.7 C 13.4 16.4, 13.4 16.5, 13.4 16.5 C 13.5 16.5, 13.5 16.5, 13.4 16.4 C 13.4 16.3, 13.4 16.3, 13.4 16.2 C 13.4 16.2, 13.4 16.1, 13.4 16.1 C 13.4 16, 13.4 15.8, 13.3 15.5 C 13.3 15.3, 13.3 15, 13.2 14.8 C 13.2 14.7, 13.2 14.6, 13.2 14.6 C 13.2 14.6, 13.1 14.5, 13.1 14.5 C 12.9 14.5, 12.9 14.5, 12.9 14.6"/><path class="ant-leg ant-leg-a" style="transform-origin:18.9px 15.8px" d="M 18.9 15.9 C 18.8 15.9, 18.8 15.9, 18.7 15.9 C 18.7 15.9, 18.7 15.9, 18.7 15.9 C 18.7 15.9, 18.9 16.5, 19 16.8 C 19.3 17.5, 19.4 17.6, 19.7 17.6 C 20 17.6, 20.1 17.6, 20.3 17.7 C 20.7 17.8, 20.7 17.8, 20.6 17.6 C 20.4 17.4, 20.1 17.3, 19.8 17.4 C 19.7 17.4, 19.7 17.3, 19.6 17.1 C 19.5 17, 19.1 16, 19 15.9 C 19 15.9, 19 15.9, 19 15.9 C 19 15.9, 19 15.9, 18.9 15.9"/><path class="ant-leg ant-leg-b" style="transform-origin:20.7px 14.5px" d="M 20.4 14.6 C 20.5 14.9, 20.7 15.8, 20.8 16.3 L 20.9 16.6 21 16.5 C 21.1 16.3, 21.1 16.3, 21.2 16.5 C 21.3 16.8, 21.4 17, 21.6 17.2 C 22 17.6, 22.5 17.8, 23.3 18 C 23.5 18.1, 24 18.2, 24 18.2 C 24 18.2, 24 18.2, 24 18.1 L 24 18 23.8 18 C 23.7 18, 23.5 17.9, 23.3 17.8 C 22.2 17.5, 21.8 17.2, 21.5 16.5 C 21.4 16.2, 21.4 16.3, 21.5 16.3 C 21.5 16.3, 21.5 16.3, 21.5 16.3 C 21.5 16.3, 21.5 16.1, 21.4 15.9 C 21.3 15.7, 21.2 15.3, 21.1 15.1 C 21 14.9, 20.9 14.7, 20.9 14.7 L 20.9 14.6 20.7 14.5 L 20.4 14.5 20.4 14.6"/></g></g></svg>';
// Timão: aro, cubo e oito raios com punhos, nas cores do site.
const HELM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="1.7"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4M4.8 4.8l2.8 2.8M16.4 16.4l2.8 2.8M19.2 4.8l-2.8 2.8M7.6 16.4l-2.8 2.8"/><path d="M12 7.3v3M12 13.7v3M7.3 12h3M13.7 12h3" stroke-width="1.2" opacity=".7"/></svg>';

// Pincel de Minas em Fragmentos: o case "escapa" da própria composição e pinta o portfólio inteiro.
// Pinceladas com textura de cerdas atravessam a tela a partir do pincel, enquanto as cores do site
// (variáveis --paint-* em main.css) se misturam por etapas: brilhos, textos, superfícies e fundos.
// O estado vale só para esta visita: nada é guardado, e recarregar volta ao azul-petróleo.
const BRUSH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M 20.22 2.97 C 19.87 3.09, 19.64 3.25, 19.1 3.77 C 18.81 4.04, 16.57 6.19, 14.12 8.53 L 9.65 12.8 9.87 12.87 C 11.02 13.22, 12.08 14.23, 12.51 15.38 C 12.56 15.52, 12.62 15.63, 12.64 15.63 C 12.68 15.63, 21.4 6.53, 22 5.87 C 23.06 4.7, 22.26 2.88, 20.7 2.9 C 20.55 2.9, 20.34 2.93, 20.22 2.97 M 8.12 13.93 C 7.56 14, 6.85 14.28, 6.34 14.63 C 5.96 14.88, 5.56 15.35, 5.03 16.14 C 4.14 17.45, 3.51 17.94, 2.05 18.42 C 1.76 18.52, 1.53 18.62, 1.53 18.64 C 1.61 18.96, 2.05 19.54, 2.46 19.86 C 4.12 21.17, 7.07 21.48, 9.16 20.57 C 10.39 20.03, 11.23 19.1, 11.53 17.97 C 11.65 17.54, 11.64 16.73, 11.51 16.27 C 11.08 14.66, 9.73 13.73, 8.12 13.93"/></svg>';
const MINAS_INK = ['#FFC301', '#FF7E05', '#E10369', '#749E34', '#0A61DF', '#F7DB94', '#0E7A7D', '#F57CB2'];
const PETROL_INK = ['#75C6BB', '#3E8C8F', '#A9DCD4', '#2F7A80', '#CFEFEA', '#15262C', '#5FAFA5'];
const PAINT_MS = 2600; // casa com as durações e atrasos das variáveis --paint-* em main.css
const minasActive = () => document.documentElement.classList.contains('minas-palette');
const brushLabel = on => on ? 'Restaurar as cores originais' : 'Pintar o portfólio com Minas em Fragmentos';

// Mistura atual (0 = petróleo, 1 = Minas), lida a cada quadro pelos palcos 3D (three-common.js).
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let mixFrom = 0, mixTo = 0, mixT0 = 0, mixDur = 1;
globalThis.portfolioPaint = {
  mix() { const t = Math.min(1, Math.max(0, (performance.now() - mixT0) / mixDur)); return mixFrom + (mixTo - mixFrom) * easeInOut(t); },
};

let paintBusy = false;
function toggleMinasPalette(btn) {
  if (paintBusy) return;
  const on = !minasActive(), quiet = reducedMotion();
  paintBusy = true; setTimeout(() => { paintBusy = false; }, quiet ? 500 : 1500);
  mixFrom = globalThis.portfolioPaint.mix(); mixTo = on ? 1 : 0; mixT0 = performance.now() + (quiet ? 0 : 150); mixDur = quiet ? 500 : PAINT_MS - 400;
  btn.classList.remove('is-painting'); void btn.offsetWidth; btn.classList.add('is-painting');
  setTimeout(() => btn.classList.remove('is-painting'), 900);
  if (!quiet) paintStrokes(btn, on ? MINAS_INK : PETROL_INK);
  // As cores começam a mudar logo depois da primeira pincelada tocar a tela.
  setTimeout(() => {
    document.documentElement.classList.toggle('minas-palette', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', brushLabel(on)); btn.title = brushLabel(on);
  }, quiet ? 0 : 150);
  setTimeout(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = on ? '#042040' : '#0B171B';
  }, quiet ? 0 : PAINT_MS * .6);
}

// Camada de tinta: uma tela por cima de tudo (popover no topo, acima do case aberto).
function paintStrokes(btn, inks) {
  const cv = document.createElement('canvas');
  cv.className = 'paint-stage'; cv.setAttribute('aria-hidden', 'true');
  const top = 'showPopover' in cv;
  if (top) { cv.setAttribute('popover', 'manual'); document.body.append(cv); cv.showPopover(); }
  else (btn.closest('dialog') || document.body).append(cv);
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineCap = 'round'; g.lineJoin = 'round';

  // Pinceladas largas que saem do pincel e varrem a tela em faixas, cada uma numa cor.
  const b = btn.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
  const n = W < 700 ? 5 : 7, band = H / n, width = band * 1.75;
  const order = [...Array(n).keys()].sort((i, j) => Math.abs(i * band - by) - Math.abs(j * band - by)); // perto do pincel primeiro
  const strokes = order.map((i, k) => {
    const yc = (i + .5) * band + rr(-.18, .18) * band;
    const p0 = k === 0 ? [bx, by] : [W + width * .3, yc + rr(-.6, .6) * band];
    const p3 = [-width * .6, yc + rr(-.9, .9) * band];
    const bend = rr(-1.1, 1.1) * band;
    const p1 = [W * rr(.62, .8), (p0[1] * 2 + yc) / 3 + bend], p2 = [W * rr(.2, .38), (p3[1] * 2 + yc) / 3 - bend];
    // Cada cerda tem seu próprio avanço: as do meio vão à frente e as das bordas ficam para trás,
    // com fios soltos adiantados ou atrasados. Assim a ponta e a cauda ficam arredondadas e irregulares.
    const bristles = Array.from({ length: 30 }, () => {
      const off = rr(-.5, .5), edge = off * off * 4; // 0 no centro, 1 na borda
      const stray = Math.random() < .18;
      return { off, lw: rr(.03, .1) * width * (1 - edge * .35), a: rr(.16, .5) * (1 - edge * .3), j: rr(0, TAU),
        late: edge * .09 + rr(0, stray ? .14 : .05), lead: -edge * .11 + (stray ? rr(-.12, .06) : rr(-.035, .02)) };
    });
    return { p: [p0, p1, p2, p3], ink: inks[k % inks.length], start: k * 110 + rr(0, 60), dur: rr(950, 1250), t: 0, bristles, w: width * rr(.85, 1.1) };
  });
  const at = (p, t) => { const u = 1 - t; return [0, 1].map(c => u * u * u * p[0][c] + 3 * u * u * t * p[1][c] + 3 * u * t * t * p[2][c] + t * t * t * p[3][c]); };
  const pos = (s, t, br) => {
    const a = at(s.p, t), c = at(s.p, Math.min(1, t + .01)), dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
    // A pincelada afina nas pontas (pressão do pincel) e as cerdas ondulam um pouco.
    const press = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .35;
    const o = br.off * s.w * press + Math.sin(t * 9 + br.j) * s.w * .02;
    return [a[0] - dy / l * o, a[1] + dx / l * o];
  };
  const t0 = performance.now(), drops = [];
  const tick = now => {
    let live = false;
    g.clearRect(0, 0, W, H);
    for (const s of strokes) {
      const u = Math.min(1, Math.max(0, (now - t0 - s.start) / s.dur));
      if (u < 1) live = true;
      const t1 = 1 - (1 - u) ** 2.2; // arranca rápido e assenta devagar, como a mão
      if (t1 <= 0) continue;
      g.strokeStyle = s.ink;
      for (const br of s.bristles) {
        // A diferença entre as cerdas some no fim, para todas terminarem fora da tela.
        const tb = Math.min(1, t1 + br.lead * (1 - t1 ** 6));
        if (tb <= br.late) continue;
        // Corpo da cerda e, na frente, uma ponta mais fina e mais clara (o pincel perdendo tinta).
        const tip = Math.min(tb - br.late, .045), seg = (a, b, lw, al) => {
          if (b <= a) return;
          g.globalAlpha = al; g.lineWidth = lw; g.beginPath();
          for (let k = 0, steps = Math.max(2, Math.ceil((b - a) * 90)); k <= steps; k++) { const q = pos(s, a + (b - a) * k / steps, br); k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
          g.stroke();
        };
        seg(br.late, tb - tip, br.lw, br.a);
        seg(tb - tip, tb, br.lw * .5, br.a * .7);
      }
      // Respingos que ficam pelo caminho.
      if (u < 1 && Math.random() < .35) { const q = at(s.p, t1); drops.push([q[0] + rr(-.75, .75) * s.w, q[1] + rr(-.75, .75) * s.w, rr(1.5, 4.5), rr(.25, .5), s.ink]); }
    }
    for (const d of drops) { g.globalAlpha = d[3]; g.fillStyle = d[4]; g.beginPath(); g.arc(d[0], d[1], d[2], 0, TAU); g.fill(); }
    if (live) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  // A tinta "seca" e some enquanto as cores do site terminam de assentar.
  setTimeout(() => cv.classList.add('is-drying'), 1250);
  setTimeout(() => { if (top) try { cv.hidePopover(); } catch {} cv.remove(); }, 1250 + 1500);
}
export const eggButton = egg => egg === 'minas-palette'
  ? `<button class="case-egg case-egg-brush" type="button" data-egg="minas-palette" aria-pressed="${minasActive()}" aria-label="${brushLabel(minasActive())}" title="${brushLabel(minasActive())}">${BRUSH_ICON}</button>`
  : egg === 'formigas'
  ? `<button class="case-egg case-egg-ant" type="button" data-egg="formigas" aria-label="Chamar as formigas" title="Chamar as formigas">${ANT_ICON}</button>`
  : egg === 'apito'
    ? `<button class="case-egg case-egg-helm" type="button" data-egg="apito" aria-label="Tocar o apito do navio" title="Tocar o apito do navio">${HELM_ICON}</button>`
    : '';

/* ---------- Sons do jogo (js/audio.js do Meu, Formigueiro): assovio e passinhos ---------- */
let ac, white;
function audio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (!white) {
      const len = ac.sampleRate * 2; white = ac.createBuffer(1, len, ac.sampleRate);
      const d = white.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  } catch { return null; }
}
const VOL = .3; // mesmo volume-base do jogo (0,5 × 0,6)
function tone(freq, dur, type = 'sine', vol = .2, slide = 0, delay = 0) {
  const c = audio(); if (!c) return;
  const t0 = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol * VOL, t0 + .01); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + .05);
}
function noiseBurst(dur, freq, vol, type = 'bandpass', delay = 0) {
  const c = audio(); if (!c) return;
  const t0 = c.currentTime + delay, s = c.createBufferSource(); s.buffer = white;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 1.2;
  const g = c.createGain(); g.gain.setValueAtTime(vol * VOL, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
}
const sfx = {
  // Pequeno assovio, com variação de altura a cada toque ('antWhistle').
  whistle() { const f = rr(720, 850); tone(f, .15, 'sine', .068, 350); tone(f + 330, .15, 'sine', .040, -180, .10); tone((f + 330) * 2, .10, 'sine', .008, -260, .10); },
  // Resposta descendente, curta ('antWhistleClose').
  whistleClose() { const f = rr(970, 1050); tone(f, .14, 'sine', .047, -190); tone(f - 210, .15, 'sine', .032, -280, .075); },
  // Passinho na terra ('journeyStep'), mais baixo porque são várias formigas.
  step() { noiseBurst(.065, rr(550, 850), .03, 'lowpass'); noiseBurst(.033, rr(1400, 2200), .015, 'bandpass', .008); tone(rr(170, 230), .064, 'triangle', .01, -65); },
};

/* ---------- Formigas ---------- */
let colony = null;
function playAnts(btn) {
  if (colony) return;
  const dlg = btn.closest('dialog'), shell = dlg?.querySelector('.case-shell'), body = shell?.querySelector('.case-body');
  if (!body) return;
  sfx.whistle();
  btn.classList.add('is-active');
  // Conclui a entrada do case antes de medir as posições; sem saltos durante o transporte.
  for (const el of [dlg, ...body.children]) for (const a of el.getAnimations?.() || []) {
    if (a.animationName === 'case-in' || a.animationName === 'rise-in') { try { a.finish(); } catch {} }
  }

  // Todo o conteúdo do case vai embora, no tamanho original, inclusive o que está abaixo da tela.
  const els = [...body.querySelectorAll('.case-head .card-kicker, h2, .lead, .case-meta, .case-block h3, .case-block p, .case-block li, .case-aside li, .case-gallery-wrap > .case-block, .case-gallery figure, .case-single, .case-video, .case-palette h3, .case-palette li, .case-links .btn, .case-refs')]
    .filter(el => { const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8; })
    .filter((el, _, all) => !all.some(o => o !== el && o.contains(el)))
    .filter(el => {
      const gallery = el.closest('.case-gallery');
      if (!gallery) return true;
      const a = el.getBoundingClientRect(), b = gallery.getBoundingClientRect();
      // Não transportar cartões que estão fora da janela horizontal do carrossel.
      return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1;
    });
  if (!els.length) { btn.classList.remove('is-active'); return; }

  if (reducedMotion()) {
    // Sem movimento: os pedaços só somem e voltam.
    const saved = els.map(el => ({ el, style: el.getAttribute('style') }));
    const finish = () => {
      clearTimeout(showTimer); clearTimeout(endTimer);
      for (const { el, style } of saved) { if (style === null) el.removeAttribute('style'); else el.setAttribute('style', style); }
      btn.classList.remove('is-active'); if (colony?.finish === finish) colony = null;
      dlg.removeEventListener('close', finish);
    };
    els.forEach(el => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; });
    const showTimer = setTimeout(() => els.forEach(el => { el.style.opacity = ''; }), 1400);
    const endTimer = setTimeout(() => { finish(); sfx.whistleClose(); }, 1900);
    colony = { finish, fadeOut: finish };
    dlg.addEventListener('close', finish, { once: true });
    return;
  }

  // Palco: uma tela de desenho sobre a área do case, dentro da janela (camada superior da página).
  const view = shell.getBoundingClientRect();
  const dr = dlg.getBoundingClientRect();
  const W = view.width, H = view.height;
  const layer = document.createElement('div');
  layer.className = 'ant-carry-layer';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, { position: 'absolute', left: `${view.left - dr.left - dlg.clientLeft}px`, top: `${view.top - dr.top - dlg.clientTop}px`, width: `${W}px`, height: `${H}px`, overflow: 'hidden', pointerEvents: 'none', zIndex: '14' });
  // A barra fixa do case fica acima do palco. Nenhum recorte do carrossel afeta as peças.
  const toolbar = shell.querySelector('.case-toolbar');
  layer.style.clipPath = `inset(${toolbar?.getBoundingClientRect().height || 0}px 0 0 0)`;
  dlg.appendChild(layer);
  const cv = document.createElement('canvas');
  cv.className = 'ant-stage'; cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' });
  layer.appendChild(cv);
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const g = cv.getContext('2d');
  if (!g) { layer.remove(); btn.classList.remove('is-active'); return; }
  // Mantém o scroll horizontal estável enquanto as imagens estão sendo levadas.
  const galleries = [...new Set(els.map(el => el.closest('.case-gallery')).filter(Boolean))].map(el => {
    const saved = { el, style: el.getAttribute('style'), left: el.scrollLeft };
    Object.assign(el.style, { overflowX: 'hidden', scrollSnapType: 'none', scrollBehavior: 'auto', pointerEvents: 'none' });
    el.scrollLeft = saved.left;
    return saved;
  });
  // A página continua rolando: posições presas ao conteúdo; a tela desenha com o deslocamento.
  const scroll0 = shell.scrollTop, scrolled = () => shell.scrollTop - scroll0;

  const antScale = Math.max(3, Math.min(4.2, Math.min(W, H) / 190));
  const pad = 30 * antScale; // folga para a formiga sumir por inteiro
  const newAnt = (x, y, hd) => ({ x, y, hd, v: 0, vmax: rr(210, 265) * (antScale / 3.2), s: antScale * rr(.92, 1.06), gait: rr(0, TAU), wob: rr(0, TAU), wobF: rr(.9, 1.5) });
  const HEAD = 5.5; // da cintura à mandíbula, em unidades do modelo
  // Um ponto na lateral, fora da tela, a uma altura sorteada perto de y: cada formiga chega numa diagonal.
  const edgePoint = (sideX, y, spread) => ({ x: sideX, y: y + rr(-1, 1) * spread });
  // A formiga para com a cabeça no meio da borda de baixo da peça, no ângulo em que chegou.
  // Saída que continua mais ou menos a direção em que a formiga vinha (curva leve, sem virada forte).
  const onward = (x, y, hd, toX) => {
    const dir = Math.cos(hd) >= 0 ? 1 : -1, slope = Math.max(-.55, Math.min(.55, Math.atan2(Math.sin(hd), Math.abs(Math.cos(hd))) + rr(-.25, .25)));
    return { x: toX, y: y + Math.tan(slope) * Math.abs(toX - x) * (dir === Math.sign(toX - x) ? 1 : -1) };
  };
  const gripFrom = (p, from) => {
    const bx = p.cx, by = p.cy + p.h / 2 + 2.5 * antScale;
    const a = Math.atan2(by - from.y, bx - from.x);
    return { x: bx - Math.cos(a) * HEAD * antScale, y: by - Math.sin(a) * HEAD * antScale };
  };

  // Uma peça = um elemento da página + a formiga que segura por baixo.
  const pieces = els.map(el => {
    const gallery = el.closest('.case-gallery');
    const box = gallery && el.querySelector('.img-button');
    const img = box?.querySelector('img');
    const r = (box || el).getBoundingClientRect();
    const cx = r.left - view.left + r.width / 2, cy = r.top - view.top + r.height / 2;
    let carry = null;
    if (gallery && box && img) {
      // Cópia visual inteira, fora da máscara e do overflow do carrossel.
      // O elemento real permanece no DOM, reservando exatamente seu espaço.
      const br = gallery.getBoundingClientRect(), bs = getComputedStyle(box), is = getComputedStyle(img);
      const copy = document.createElement('div');
      Object.assign(copy.style, { position: 'absolute', left: `${r.left - view.left}px`, top: `${r.top - view.top}px`, width: `${r.width}px`, height: `${r.height}px`, boxSizing: 'border-box', overflow: 'hidden', borderRadius: bs.borderRadius, border: bs.border, background: bs.backgroundColor, transformOrigin: '50% 100%', visibility: 'hidden', pointerEvents: 'none', willChange: 'transform' });
      const image = document.createElement('img');
      image.alt = ''; image.src = img.currentSrc || img.src;
      Object.assign(image.style, { display: 'block', width: '100%', height: '100%', maxWidth: 'none', objectFit: is.objectFit, objectPosition: is.objectPosition });
      copy.appendChild(image); layer.insertBefore(copy, cv);
      carry = { copy, box, clipL: Math.max(0, br.left - r.left), clipR: Math.max(0, r.right - br.right), visibility: el.style.visibility };
    }
    // Sempre em frente, sem meia-volta: entra pela lateral mais próxima e sai pela oposta,
    // cada uma numa inclinação diferente (sobe ou desce um pouco no caminho).
    const side = cx < W / 2 ? -1 : 1, face = -side; // face: 1 = andando para a direita
    const clear = pad + r.width / 2 + 16; // a peça inteira precisa sair
    const y0 = cy + r.height / 2;
    const spread = Math.min(H * .32, 60 + Math.abs(cx - W / 2) * .5);
    const from = edgePoint(side < 0 ? -pad : W + pad, y0, spread);
    const p = {
      el, carry, savedStyle: el.getAttribute('style'), cx, cy, w: r.width, h: r.height, side, face, clear,
      phase: 'in', delay: rr(0, 1), wait: 0, lift: 0, rot: 0, spread,
    };
    p.target = gripFrom(p, from);
    const a0 = Math.atan2(p.target.y - from.y, p.target.x - from.x);
    p.exit = onward(p.target.x, p.target.y, a0, face > 0 ? W + clear : -clear);
    p.lead = newAnt(from.x, from.y, a0 + rr(-.35, .35)); // começa um pouco torta e corrige em curva
    return p;
  });
  pieces.forEach(({ el, carry }) => { if (!carry) { el.style.animation = 'none'; el.style.transition = 'none'; el.style.willChange = 'transform'; el.style.transformOrigin = '50% 100%'; } });

  // Geometria da peça erguida: gira e se desloca em torno da borda de baixo (onde a formiga segura).
  const head = a => ({ x: a.x + Math.cos(a.hd) * 5.5 * a.s, y: a.y + Math.sin(a.hd) * 5.5 * a.s });
  const pose = p => {
    const hp = head(p.lead), bottom = p.cy + p.h / 2;
    return { dx: (hp.x - p.cx) * p.lift, dy: (hp.y - 2.5 * p.lead.s - bottom) * p.lift, rot: p.rot * p.lift, ox: p.cx, oy: bottom };
  };
  const placePiece = p => {
    if (p.carry) {
      const { copy, visibility, clipL, clipR } = p.carry;
      if (p.lift <= 0) {
        copy.style.visibility = 'hidden'; p.el.style.visibility = visibility;
        return;
      }
      // Oculta a origem e desenha uma única peça. Recorte lateral é liberado ao erguer
      // e restaurado ao pousar; nunca deixa pedaços do original para trás.
      p.el.style.visibility = 'hidden';
      copy.style.visibility = p.phase === 'away' || (p.phase === 'back' && p.delay > 0) ? 'hidden' : 'visible';
      const q = pose(p), edge = 1 - p.lift;
      copy.style.clipPath = `inset(0 ${clipR * edge}px 0 ${clipL * edge}px)`;
      copy.style.transform = `translate(${q.dx}px, ${q.dy - scrolled()}px) rotate(${q.rot}rad)`;
      return;
    }
    if (p.lift <= 0) { p.el.style.transform = ''; return; }
    const q = pose(p);
    p.el.style.transform = `translate(${q.dx}px, ${q.dy}px) rotate(${q.rot}rad)`;
  };
  // Caminhada orgânica: curva suave até o alvo, acelera e freia.
  const walk = (a, tx, ty, dt, t) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    if (d < 10) { a.x = tx; a.y = ty; a.v = 0; return 0; }
    // ondulação leve no caminho; perto do alvo ela some e a curva fecha, para chegar sem rodar
    const want = Math.atan2(dy, dx) + Math.sin(t * a.wobF + a.wob) * Math.min(.14, d / 900);
    a.hd += angDiff(a.hd, want) * Math.min(1, dt * (2.2 + 160 / Math.max(20, d)));
    a.v += (Math.min(a.vmax, 40 + d * 3) - a.v) * Math.min(1, dt * 4);
    const step = Math.min(d, a.v * dt);
    a.x += Math.cos(a.hd) * step; a.y += Math.sin(a.hd) * step;
    a.gait += step / (a.s * 2.4);
    return d;
  };
  const ease = (cur, to, dt, k) => cur + (to - cur) * Math.min(1, dt * k);

  let last = performance.now(), t = 0, stepClock = 0, returning = false, pause = 0, fading = false;
  const frame = now => {
    const dt = Math.min(.08, (now - last) / 1000); last = now; t += dt;
    const sc = scrolled();
    let moving = 0, done = 0;
    const visible = a => a.y > sc - pad && a.y < sc + H + pad;
    for (const p of pieces) {
      const L = p.lead;
      if (p.delay > 0) { p.delay -= dt; if (p.carry) placePiece(p); continue; }
      if (p.phase === 'in' || p.phase === 'back') {
        // vai até a borda de baixo da peça (ou volta com ela)
        const gp = p.target;
        const dl = walk(L, gp.x, gp.y, dt, t); if (visible(L)) moving++;
        if (p.phase === 'in') p.rot = ease(p.rot, 0, dt, 2);
        if (dl < 10) { p.phase = p.phase === 'in' ? 'grab' : 'drop'; p.wait = .35; L.v = 0; }
      } else if (p.phase === 'grab') { // toca com as antenas e ergue a peça
        p.wait -= dt; p.lift = Math.min(1, p.lift + dt / .45); L.gait += dt * 15.5;
        if (p.wait <= 0 && p.lift >= 1) p.phase = 'out';
      } else if (p.phase === 'out') { // sai da tela com a peça inteira
        if (walk(L, p.exit.x, p.exit.y, dt, t) < 10) p.phase = 'away';
        if (visible(L)) moving++;
      } else if (p.phase === 'drop') { // devolve a peça no lugar
        p.wait -= dt; p.lift = Math.max(0, p.lift - dt / .45); L.gait += dt * 15.5;
        if (p.wait <= 0 && p.lift <= 0) { p.phase = 'leave'; L.exit = onward(L.x, L.y, L.hd, p.face > 0 ? W + pad : -pad); }
      } else if (p.phase === 'leave') { // segue em frente e vai embora
        if (walk(L, L.exit.x, L.exit.y, dt, t) < 10) p.phase = 'gone'; else if (visible(L)) moving++;
      } else done++;

      // Enquanto carregam, a peça inclina de leve no sentido da caminhada, sem tremer.
      if (p.phase === 'out' || p.phase === 'back') {
        const lean = Math.max(-.08, Math.min(.08, Math.atan2(Math.sin(L.hd), Math.abs(Math.cos(L.hd))) * .5 + (Math.cos(L.hd) < 0 ? -.035 : .035)));
        p.rot = ease(p.rot, lean, dt, 1.6);
      }
      placePiece(p);
    }

    // Tudo fora da tela: um respiro e elas voltam pelo lado por onde saíram, agora no sentido contrário.
    if (!returning && done === pieces.length) {
      pause += dt;
      if (pause > .9) {
        returning = true; sfx.whistle();
        pieces.forEach(p => {
          // Volta pelo lado por onde saiu, mas de outro ponto da lateral; continua sempre em frente.
          p.phase = 'back'; p.delay = rr(0, .8); p.face = -p.face;
          const from = edgePoint(p.face > 0 ? -p.clear : W + p.clear, p.cy + p.h / 2, p.spread);
          p.target = gripFrom(p, from);
          const L = p.lead; L.x = from.x; L.y = from.y; L.v = 0;
          L.hd = Math.atan2(p.target.y - from.y, p.target.x - from.x) + rr(-.3, .3);
        });
      }
    } else if (returning && done === pieces.length) {
      return finish();
    }

    // Passinhos na terra enquanto alguma anda na parte visível.
    stepClock -= dt;
    if (moving && stepClock <= 0 && !fading) { sfx.step(); stepClock = rr(.11, .17) * (moving > 4 ? 1 : 1.5); }

    g.setTransform(dpr, 0, 0, dpr, 0, -sc * dpr); g.clearRect(0, sc, W, H);
    for (const p of pieces) {
      const a = p.lead;
      if (p.delay > 0 || p.phase === 'away' || p.phase === 'gone' || !visible(a)) continue;
      const still = p.phase === 'grab' || p.phase === 'drop';
      // Sombra macia logo abaixo do corpo (luz de cima).
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(a.x - Math.cos(a.hd) * .8 * a.s, a.y + 2.2 * a.s, 7 * a.s, 2.6 * a.s, a.hd * .35, 0, TAU); g.fill();
      // Modelo 2,5D do jogo (vista de cima e de lado). Indo para a esquerda, espelha: nunca de ré nem de cabeça para baixo.
      const opts = { pitch: 1.25, tap: still };
      if (Math.cos(a.hd) >= 0) drawAnt(g, a.x, a.y, a.hd, a.s, a.gait, !still, null, 'worker', t, opts);
      else { g.save(); g.translate(a.x, a.y); g.scale(-1, 1); drawAnt(g, 0, 0, Math.PI - a.hd, a.s, a.gait, !still, null, 'worker', t, opts); g.restore(); }
    }
    colony.raf = requestAnimationFrame(frame);
  };
  let watchdog, fadeTimer;
  const finish = () => {
    if (colony?.finish !== finish) return;
    cancelAnimationFrame(colony.raf);
    clearTimeout(watchdog); clearTimeout(fadeTimer);
    layer.remove();
    for (const { el, carry, savedStyle } of pieces) {
      if (savedStyle === null) el.removeAttribute('style'); else el.setAttribute('style', savedStyle);
      if (!carry) el.style.animation = 'none'; // evita repetir a entrada ao restaurar
    }
    for (const { el, style, left } of galleries) {
      if (style === null) el.removeAttribute('style'); else el.setAttribute('style', style);
      el.scrollLeft = left;
    }
    dlg.removeEventListener('close', finish);
    window.removeEventListener('resize', finish);
    btn.classList.remove('is-active'); colony = null;
    if (!fading) sfx.whistleClose();
  };
  // Fechar o case no meio: as formigas somem num fade e tudo volta ao lugar.
  const fadeOut = () => {
    if (fading) return; fading = true;
    layer.style.transition = 'opacity .3s ease'; layer.style.opacity = '0';
    fadeTimer = setTimeout(finish, 320);
  };
  colony = { raf: requestAnimationFrame(frame), finish, fadeOut };
  // Proteção contra uma animação interrompida por redimensionamento ou aba suspensa.
  watchdog = setTimeout(finish, 30000);
  dlg.addEventListener('close', finish, { once: true });
  window.addEventListener('resize', finish, { once: true });
}

// Chamado quando o case começa a fechar.
export function stopEasterEggs() { colony?.fadeOut?.(); }

/* ---------- Apito do navio: a gravação do museu virtual ---------- */
let hornBuffer = null, hornLoading = null, hornPlaying = null;
function loadHorn() {
  const c = audio(); if (!c) return Promise.resolve(null);
  hornLoading = hornLoading || fetch('assets/audio/apito-titanic.mp3')
    .then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no)))
    .then(buf => (hornBuffer = buf)).catch(() => null);
  return hornLoading;
}
async function playWhistle(btn) {
  btn.classList.remove('is-blowing'); void btn.offsetWidth; btn.classList.add('is-blowing');
  clearTimeout(btn._t); btn._t = setTimeout(() => btn.classList.remove('is-blowing'), 3800);
  const c = audio(); if (!c) return;
  const buf = hornBuffer || await loadHorn(); if (!buf) return;
  try { hornPlaying?.stop(); } catch { /* já terminou */ }
  const src = c.createBufferSource(), gain = c.createGain();
  src.buffer = buf; gain.gain.value = .8; src.connect(gain); gain.connect(c.destination); src.start();
  hornPlaying = src;
}

export function bindEasterEggs(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-egg]');
    if (!b) return;
    if (b.dataset.egg === 'formigas') playAnts(b);
    else if (b.dataset.egg === 'apito') playWhistle(b);
    else if (b.dataset.egg === 'minas-palette') toggleMinasPalette(b);
  });
  // O apito começa a carregar quando o mouse chega perto do timão, para tocar sem atraso.
  root.addEventListener('pointerover', e => { if (e.target.closest?.('[data-egg="apito"]') && !hornBuffer) loadHorn(); });
}

/* ---------- Piano da galeria do Titanic ----------
   Na foto do piano (titanic/piano.jpg), aberta no visualizador, cada tecla toca a própria nota com a
   mesma síntese do piano do museu virtual. Com mouse, arrastar sobre as teclas faz um glissando.
   Nada no visualizador muda: só ouvimos cliques sobre a imagem e desenhamos um brilho rápido na tecla. */
const PIANO_SRC = 'titanic/piano.jpg';
let pianoKeys = null, pianoVoices = [], pianoRoom = null;
const loadPianoKeys = () => pianoKeys ? Promise.resolve(pianoKeys) : import('../data/piano-keys.js').then(m => (pianoKeys = m.default));

// Sala pequena: um impulso curto gerado uma vez, para a nota não soar seca.
function room(c) {
  if (pianoRoom) return pianoRoom;
  const len = c.sampleRate * 1.1 | 0, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const cv = c.createConvolver(); cv.buffer = b; const g = c.createGain(); g.gain.value = .14; cv.connect(g); g.connect(c.destination);
  return (pianoRoom = cv);
}
// Duas cordas levemente desafinadas por nota, parciais inarmônicas que decaem mais rápido nos agudos,
// filtro que escurece ao longo da nota e a batida curta do martelo (mesma receita do museu).
function pianoTone(m) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + .005, f = 440 * Math.pow(2, (m - 69) / 12), B = .00035 * Math.pow(f / 261.6, 1.2);
  pianoVoices = pianoVoices.filter(v => v.end > c.currentTime);
  if (pianoVoices.length >= 14) { const v = pianoVoices.shift(); try { v.g.gain.cancelScheduledValues(c.currentTime); v.g.gain.setTargetAtTime(0, c.currentTime, .03); } catch {} }
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5;
  lp.frequency.setValueAtTime(Math.min(9000, f * 9 + 600), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.2), t + 1.4);
  const tau = Math.max(.35, Math.min(3.2, 2.6 * Math.sqrt(220 / f))), hold = Math.min(1.6, tau * 1.1), vol = .2 * Math.min(1, Math.pow(261.6 / f, .18));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.setTargetAtTime(vol * .55, t + .004, .09); g.gain.setTargetAtTime(0, t + .25, tau); g.gain.setTargetAtTime(0, t + hold, .12);
  const n = f > 1800 ? 3 : f > 700 ? 5 : 7;
  for (let k = 1; k <= n; k++) {
    const fk = k * f * Math.sqrt(1 + B * k * k); if (fk > 14000) break;
    for (const sg of [-1, 1]) {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = fk * (1 + sg * .0004);
      og.gain.setValueAtTime(.5 / Math.pow(k, 1.35), t); og.gain.setTargetAtTime(0, t, tau / (1 + .55 * (k - 1)));
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + hold + .6);
    }
  }
  try {
    const nb = c.createBuffer(1, c.sampleRate * .03 | 0, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const ns = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain();
    ns.buffer = nb; nf.type = 'bandpass'; nf.frequency.value = Math.min(5000, f * 4 + 800); nf.Q.value = 1.2; ng.gain.value = .05;
    ns.connect(nf); nf.connect(ng); ng.connect(lp); ns.start(t);
  } catch {}
  lp.connect(g); g.connect(c.destination); try { g.connect(room(c)); } catch {}
  pianoVoices.push({ g, end: t + hold + .6 });
}
const inQuad = (x, y, q) => {
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const xi = q[2 + i * 2], yi = q[3 + i * 2], xj = q[2 + j * 2], yj = q[3 + j * 2];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
function keyAt(img, e) {
  if (!pianoKeys) return null;
  const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  return pianoKeys.find(k => inQuad(x, y, k)) || null;
}
// Brilho rápido na tecla tocada, desenhado por cima da foto.
function flashKey(img, k) {
  const r = img.getBoundingClientRect(), ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 1 1'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  Object.assign(svg.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'none', zIndex: 5, transition: 'opacity .28s ease-out' });
  const pg = document.createElementNS(ns, 'polygon');
  pg.setAttribute('points', [0, 1, 2, 3].map(i => `${k[2 + i * 2]},${k[3 + i * 2]}`).join(' '));
  pg.setAttribute('fill', getComputedStyle(document.documentElement).getPropertyValue(k[1] ? '--paint-glow' : '--paint-accent').trim() || '#75C6BB');
  pg.setAttribute('fill-opacity', k[1] ? '.55' : '.45'); // brilho da tecla nas cores atuais do site
  pg.setAttribute('stroke', 'none'); pg.style.stroke = 'none'; pg.style.strokeWidth = '0'; // o CSS do site dá contorno a todo svg
  svg.append(pg); img.closest('dialog')?.append(svg);
  requestAnimationFrame(() => requestAnimationFrame(() => { svg.style.opacity = '0'; }));
  setTimeout(() => svg.remove(), 340);
}
export function bindPianoGallery() {
  const img = document.getElementById('lbImg'); if (!img) return;
  const isPiano = () => (img.currentSrc || img.src || '').includes(PIANO_SRC);
  let down = false, last = null;
  const play = e => { const k = keyAt(img, e); if (!k || k === last) return; last = k; pianoTone(k[0]); flashKey(img, k); };
  img.addEventListener('load', () => { img.style.cursor = ''; if (isPiano()) loadPianoKeys(); });
  img.addEventListener('pointerdown', e => {
    if (!isPiano()) return;
    loadPianoKeys().then(() => { down = true; last = null; play(e); });
  });
  img.addEventListener('pointermove', e => {
    if (!isPiano() || !pianoKeys || e.pointerType !== 'mouse') return;
    img.style.cursor = keyAt(img, e) ? 'pointer' : '';
    if (down) play(e);
  });
  addEventListener('pointerup', () => { down = false; last = null; });
  addEventListener('pointercancel', () => { down = false; last = null; });
}
