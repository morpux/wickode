# Wickode

<p align="center">
  <img src="public/icons/icon.svg" alt="Wickode Logo" width="84" height="84" />
</p>

**Wickode** es un terminal interactivo de trading **Paper** y estudio visual de estrategias (**Pipeline NN L0–L4** + **Ranking Multi-Par L6**) que funciona directamente en el navegador en **PC y celular (PWA)** usando únicamente feeds públicos de mercado (sin claves API privadas).

🌐 **Demo en vivo:** [https://wickode.xyz](https://wickode.xyz) · [https://wickode.web.app](https://wickode.web.app)

---

## Características (Edición Pública)

- **Terminal Interactivo (Paper):**
  - Velas japonesas de alto DPI, precios y velas en vivo desde feeds públicos de Binance, zoom/pan (mouse y gestos táctiles pinch/pan/long-press), y navegación hacia tiempo futuro.
  - Niveles de **Soporte y Resistencia con desgaste** (*S/R Wear*), capas de indicadores NN y operaciones Paper (*Mis Ops*) con trazado FIFO.
  - **Planificador TP/SL interactivo** (`Shift + Arrastrar` en PC o botón `📐 TP/SL` en móvil) con ajuste directo de Entrada, TP, SL, R:R y nocional.
  - Modo **Replay / LIVE**, boleta de órdenes Paper, libro de órdenes, posiciones, historial y cartera local.
- **Pipeline NN Visual (L0–L4):**
  - Grafo DAG interactivo *Agent-as-Neuron* (L0 Micro → L1 Patrones → L2 Indicadores → L3 Decisiones → L4 Backtest y optimización `∇θ`).
  - Inspector de parámetros, analizador de nodos y presets configurables (incluyendo estrategias de acumulación Spot y futuros).
- **L6 Ranking Multi-Par:**
  - Evaluación masiva y ranking OOS/Robusto de presets L4 sobre múltiples pares con caché local en IndexedDB.
- **PWA Instalable y Segura:**
  - Funciona en escritorio y celular (instalable desde el navegador).
  - Build de producción minificado y ofuscado con **Content-Security-Policy estricta** (`script-src 'self'`) y cero claves privadas.

---

## Cómo ejecutarlo localmente

No requiere backend ni claves API:

```bash
npm install
npm run dev
```

Abre `http://localhost:3020` en tu navegador.

### Build de producción (Firebase Hosting)

```bash
npm run build:public
```

Genera la carpeta `dist/` con assets con hash, minificación/ofuscación y verificación automática de seguridad.

---

## Aviso Legal

Wickode es una herramienta de software con fines educativos, de análisis técnico y simulación (*paper trading*). **No constituye asesoría financiera ni recomendación de inversión.**

## Licencia

Este proyecto se distribuye bajo la licencia **PolyForm Noncommercial License 1.0.0** ([LICENSE](LICENSE)).

- ✅ Puedes descargar, estudiar, modificar y ejecutar el código **gratuitamente para fines personales, educativos o no comerciales**.
- ❌ **No está permitido ningún uso comercial ni monetización** por terceros sin autorización expresa del titular de los derechos de autor.
- Para consultas sobre licencias comerciales, contacta al titular a través de [wickode.xyz](https://wickode.xyz).
