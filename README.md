# 🚀 Turismo MEAN — Plataforma Full-Stack de Destinos de Colombia

> **Autor:** Fredy Leonardo Martinez Galeano — *Full-Stack Software Developer & Certified Scrum Master*  
> **Portafolio en Vivo:** [https://portafoliofredy.netlify.app/](https://portafoliofredy.netlify.app/) • **GitHub:** [@FredyMarG](https://github.com/FredyMarG)

---

## 📋 Descripción General

Plataforma Full-Stack desacoplada para la gestión de destinos turísticos de Colombia con API REST CRUD (`/api/destinos`), métricas agregadas (`/api/destinos/stats/resumen`), cliente Angular 16, vista interactiva en `public/` y pruebas automatizadas.

---

## 🛠️ Stack Tecnológico

- **MongoDB & Mongoose 7**
- **SQLite3 / SQL**
- **Express.js**
- **Angular 16**
- **Node.js**
- **node:test**

---

## 🗄️ Persistencia en Base de Datos Real + Sincronización Híbrida

Este proyecto cuenta con arquitectura de persistencia dual:
1. **Base de Datos Relacional SQL / NoSQL (`turismo_destinos`)**: Incluye su esquema SQL en `database/` y conexión directa mediante endpoints REST (`/api/*`).
2. **Respaldo Híbrido en Navegador (`localStorage` / `IndexedDB`)**: Garantiza funcionamiento continuo e instantáneo tanto conectado al servidor de base de datos como en entornos estáticos.

---

## ⚡ Instalación y Ejecución Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/FredyMarG/01-Turismo-MEAN-FullStack.git
cd 01-Turismo-MEAN-FullStack

# 2. Iniciar la aplicación y la Base de Datos
cd TurismoBack && npm install && npm run dev
```

### 🧪 Verificación / Tests
```bash
cd TurismoBack && npm test
```

---

## 📬 Contacto Profesional

- **Nombre:** Fredy Leonardo Martinez Galeano
- **Correo:** [fredymartinezquinto@hotmail.com](mailto:fredymartinezquinto@hotmail.com)
- **WhatsApp / Teléfono:** [+57 315 238 8315](https://wa.me/573152388315)
- **LinkedIn:** [fredy-leonardo-martinez-galeano](https://www.linkedin.com/in/fredy-leonardo-martinez-galeano-84b5511a0)
