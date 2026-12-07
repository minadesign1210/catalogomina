/**
 * CATÁLOGO NAVIDEÑO — DATOS OFICIALES (desde Catalogo navideño.xlsx)
 * Precios tomados únicamente de la columna Subtotal.
 * Imágenes tratadas en assets/productos_procesados/ con iluminación y estilo unificado.
 */
window.CATALOGO_CONFIG = {
  negocio: {
    nombre: "Mina Design",
    subtitulo: "Edición Especial · 100% Personalizable",
    marcaHandle: "@minadesign_mx",
    instagramUrl: "https://www.instagram.com/minadesign_mx/",
    whatsappNumero: "525649332433",
    whatsappDisplay: "56 4933 2433",
    envioGratisDesde: 999,
    costoEnvioRegular: 180,
    leyendaReferencia: "Imagen de referencia · Todo es 100% personalizable",
    mensajeWhatsappInicio: "Hola, te comparto mi cotización, me interesan estos productos de tu catálogo:"
  },

  secciones: [
    {
      id: "portada",
      menuLabel: null,
      plantilla: "portada"
    },
    {
      id: "como-comprar",
      menuLabel: "Cómo comprar",
      plantilla: "pasos",
      pasos: [
        "Elige los productos de tu preferencia y revisa sus medidas, opciones y material de diseño.",
        "Agrega al carrito la cantidad que necesites y descarga tu PDF de cotización con número de pedido.",
        "Envíanos tu cotización PDF por WhatsApp para confirmar detalles, diseño y disponibilidad."
      ]
    },

    /* ==================== 1. TEXTILES (10 productos consolidados) ==================== */
    {
      id: "textiles",
      menuLabel: "Textiles",
      categoria: "Textiles",
      tituloPagina: "Textiles · Prendas y Bolsas",
      subtituloPagina: "Personalizados en DTF y Vinil textil",
      carpetaImagenes: "assets/productos/textiles/",
      plantilla: "catalogo-grid",
      tema: "rayitas-rojas",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "tex-playeras",
          nombre: "Playeras",
          precio: 220.00,
          tamanoProducto: "",
          tamanoDiseno: "40 cm x 40 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos_procesados/textiles/playeras.jpg?v=7"
        },
        {
          id: "tex-sudaderas",
          nombre: "Sudaderas",
          tamanoProducto: "",
          tamanoDiseno: "30 cm x 30 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos_procesados/textiles/sudaderas.png",
          esRecorte: true,
          opciones: [
            { id: "basica", label: "Básica", precio: 300.00 },
            { id: "media", label: "Media", precio: 420.00 },
            { id: "premium", label: "Premium", precio: 550.00 }
          ]
        },
        {
          id: "tex-chamarra",
          nombre: "Chamarra",
          precio: 560.00,
          tamanoProducto: "",
          tamanoDiseno: "10 cm x 10 cm",
          materialDiseno: "Vinil",
          imagen: "./assets/productos_procesados/textiles/chamarra.png?v=6",
          esRecorte: true
        },
        {
          id: "tex-totebag",
          nombre: "Totebag",
          precio: 80.00,
          tamanoProducto: "30 cm x 30 cm",
          tamanoDiseno: "15 cm x 15 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos_procesados/textiles/totebags.jpg?v=7"
        },
        {
          id: "tex-mochilas",
          nombre: "Mochilas",
          precio: 80.00,
          tamanoProducto: "23 cm x 32 cm",
          tamanoDiseno: "15 cm x 15 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos_procesados/textiles/mochilas.jpg"
        }
      ]
    },
    {
      id: "textiles-hogar",
      menuLabel: null,
      categoria: "Textiles",
      tituloPagina: "Textiles · Hogar y Accesorios",
      subtituloPagina: "Cobijas por tamaño, gorras, cojines, calcetas y bolsas",
      carpetaImagenes: "assets/productos/textiles/",
      plantilla: "catalogo-grid",
      tema: "marco-verde",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "tex-cobijas",
          nombre: "Cobijas",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/textiles/cobijas.jpg",
          opciones: [
            { id: "individual", label: "Individual (110×160 cm)", precio: 450.00 },
            { id: "matrimonial", label: "Matrimonial (160×220 cm)", precio: 720.00 }
          ]
        },
        {
          id: "tex-gorra",
          nombre: "Gorra Acrílico",
          precio: 60.00,
          tamanoProducto: "",
          tamanoDiseno: "10 cm x 10 cm",
          materialDiseno: "DTF | Vinil",
          imagen: "./assets/productos_procesados/textiles/gorras.jpg"
        },
        {
          id: "tex-bolsa-maquillaje",
          nombre: "Bolsas",
          precio: 70.00,
          tamanoProducto: "21.5 cm x 17 cm",
          tamanoDiseno: "",
          materialDiseno: "Vinil",
          imagen: "./assets/productos_procesados/textiles/bolsas_maquillaje.png",
          esRecorte: true
        },
        {
          id: "tex-cojines",
          nombre: "Cojines",
          precio: 90.00,
          tamanoProducto: "30 cm x 30 cm",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/textiles/cojines.jpg"
        },
        {
          id: "tex-calcetas",
          nombre: "Calcetas",
          precio: 80.00,
          tamanoProducto: "8.4 cm x 40 cm",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/textiles/calcetas.jpg"
        }
      ]
    },

    /* ==================== 2. TERMOS (10 productos) ==================== */
    {
      id: "termos",
      menuLabel: "Termos",
      categoria: "Termos",
      tituloPagina: "Termos · Colección 1",
      subtituloPagina: "Incluye grabado láser · Diseño con color bajo cotización",
      carpetaImagenes: "assets/productos/termos/",
      plantilla: "catalogo-grid",
      tema: "rayas-suaves",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "ter-delgado",
          nombre: "Termo Delgado",
          precio: 285.00,
          tamanoProducto: "500 ML",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_delgado.jpg"
        },
        {
          id: "ter-tipo-owala",
          nombre: "Termo Tipo Owala",
          precio: 290.00,
          tamanoProducto: "24 oz",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_tipo_owala.jpg"
        },
        {
          id: "ter-bala",
          nombre: "Termo Bala",
          precio: 260.00,
          tamanoProducto: "590 ML",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_bala.jpg"
        },
        {
          id: "ter-alto",
          nombre: "Termo Alto",
          precio: 295.00,
          tamanoProducto: "500 ML",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_alto.jpg"
        },
        {
          id: "ter-botella",
          nombre: "Termo Botella",
          precio: 240.00,
          tamanoProducto: "500 ML",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_botella.jpg"
        }
      ]
    },
    {
      id: "termos-2",
      menuLabel: null,
      categoria: "Termos",
      tituloPagina: "Termos · Colección 2",
      subtituloPagina: "Incluye grabado láser · Diseño con color bajo cotización",
      carpetaImagenes: "assets/productos/termos/",
      plantilla: "catalogo-grid",
      tema: "rayitas-rojas",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "ter-stanley",
          nombre: "Termo Stanley",
          precio: 360.00,
          tamanoProducto: "30 OZ",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_stanley.jpg"
        },
        {
          id: "ter-owala",
          nombre: "Termo Owala",
          precio: 340.00,
          tamanoProducto: "24 OZ",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_owala.jpg"
        },
        {
          id: "ter-yeti",
          nombre: "Termo Yeti",
          precio: 300.00,
          tamanoProducto: "12 OZ",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_yeti.jpg"
        },
        {
          id: "ter-digital",
          nombre: "Termo Digital",
          precio: 200.00,
          tamanoProducto: "500 ML",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_digital.jpg"
        },
        {
          id: "ter-agarradera",
          nombre: "Termo Agarradera",
          precio: 310.00,
          tamanoProducto: "30 OZ",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/termos/termo_agarradera.jpg"
        }
      ]
    },

    /* ==================== 3. NAVIDAD (7 productos consolidados) ==================== */
    {
      id: "navidad",
      menuLabel: "Navidad",
      categoria: "Navidad",
      tituloPagina: "Navidad · Esferas y Acrílicos",
      subtituloPagina: "Decoración personalizada para tu árbol y regalos",
      carpetaImagenes: "assets/productos/navidad/",
      plantilla: "catalogo-grid",
      tema: "marco-verde",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "nav-esferas",
          nombre: "Esferas",
          precio: 24.00,
          tamanoProducto: "#8",
          tamanoDiseno: "",
          materialDiseno: "Vinil",
          imagen: "./assets/productos_procesados/navidad/esferas.jpg"
        },
        {
          id: "nav-esferas-transp",
          nombre: "Esferas Transparentes",
          precio: 25.00,
          tamanoProducto: "#8",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/navidad/esferas_transparentes.jpg"
        },
        {
          id: "nav-acrilico-circulares",
          nombre: "Acrílicos Circulares",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/navidad/acrilico.jpg?v=7",
          opciones: [
            { id: "54", label: "5.4 cm", tamanoProducto: "5.4 cm", precio: 45.00 },
            { id: "75", label: "7.5 cm", tamanoProducto: "7.5 cm", precio: 60.00 }
          ]
        }
      ]
    },
    {
      id: "navidad-2",
      menuLabel: null,
      categoria: "Navidad",
      tituloPagina: "Navidad · Mesa, Vinos y Envoltura",
      subtituloPagina: "Detalles festivos para tu cena e intercambios",
      carpetaImagenes: "assets/productos/navidad/",
      plantilla: "catalogo-grid",
      tema: "onda-verde",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "nav-servilletas",
          nombre: "Servilletas",
          precio: 400.00,
          tamanoProducto: "8 cm x 8 cm | 100 PZS",
          tamanoDiseno: "",
          materialDiseno: "DTF",
          imagen: "./assets/productos_procesados/navidad/servilletas.jpg"
        },
        {
          id: "nav-vinos",
          nombre: "Etiquetas para Vinos",
          precio: 10.00,
          tamanoProducto: "Plantilla A4",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/navidad/vino.jpg"
        },
        {
          id: "nav-papel-envolver",
          nombre: "Papel para Envolver",
          precio: 12.00,
          tamanoProducto: "Plantilla A4",
          tamanoDiseno: "",
          materialDiseno: "Impresión",
          imagen: "./assets/productos_procesados/navidad/papel_para_envolver.jpg"
        },
        {
          id: "nav-funda-botella",
          nombre: "Funda para Botella",
          precio: 95.00,
          tamanoProducto: "15 cm x 33 cm",
          tamanoDiseno: "15 cm x 33 cm",
          materialDiseno: "DTF | Vinil",
          imagen: "./assets/productos/navidad/funda para botella.jpg"
        },
        {
          id: "nav-vasos-bambu",
          nombre: "Vasos Bambú",
          precio: 130.00,
          tamanoProducto: "16 OZ | 470 ML",
          tamanoDiseno: "10 cm x 10 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos/navidad/Vasos bambú.png"
        },
        {
          id: "nav-vasos-plasticos",
          nombre: "Vasos Plásticos",
          precio: 65.00,
          tamanoProducto: "500 ML",
          tamanoDiseno: "10 cm x 10 cm",
          materialDiseno: "DTF",
          imagen: "./assets/productos/navidad/Vasos plásticos.png"
        }
      ]
    },

    /* ==================== 4. IMPRESIONES (7 productos) ==================== */
    {
      id: "impresiones",
      menuLabel: "Impresiones",
      categoria: "Impresiones",
      tituloPagina: "Impresiones · Papelería",
      subtituloPagina: "Calendarios, menús, libretas y agendas personalizadas",
      carpetaImagenes: "assets/productos/impresiones/",
      plantilla: "catalogo-grid",
      tema: "onda-rojo",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "imp-calendario",
          nombre: "Calendario",
          precio: 210.00,
          tamanoProducto: "Oficio",
          tamanoDiseno: "",
          materialDiseno: "Impresión",
          imagen: "./assets/productos_procesados/impresiones/calendario.jpg?v=7"
        },
        {
          id: "imp-menu",
          nombre: "Menú",
          precio: 15.00,
          tamanoProducto: "Media carta",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/impresiones/menu.jpg"
        },
        {
          id: "imp-libretas",
          nombre: "Libretas",
          precio: 140.00,
          tamanoProducto: "Media carta",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/impresiones/libretas.jpg?v=7"
        },
        {
          id: "imp-agendas",
          nombre: "Agendas",
          precio: 255.00,
          tamanoProducto: "Tamaño Francés",
          tamanoDiseno: "10 cm x 10 cm",
          materialDiseno: "DTF | Vinil",
          imagen: "./assets/productos/impresiones/agendas.png"
        }
      ]
    },
    {
      id: "impresiones-2",
      menuLabel: null,
      categoria: "Impresiones",
      tituloPagina: "Impresiones · Etiquetas, Imanes y Cuadros",
      subtituloPagina: "Impresiones personalizadas para regalar o decorar",
      carpetaImagenes: "assets/productos/impresiones/",
      plantilla: "catalogo-grid",
      tema: "rayas-suaves",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "imp-etiquetas",
          nombre: "Etiquetas",
          precio: 20.00,
          tamanoProducto: "Plantilla A4",
          tamanoDiseno: "",
          materialDiseno: "Impresión",
          imagen: "./assets/productos_procesados/impresiones/etiquetas.jpg"
        },
        {
          id: "imp-imanes",
          nombre: "Imanes",
          precio: 75.00,
          tamanoProducto: "Plantilla A4",
          tamanoDiseno: "",
          materialDiseno: "Impresión",
          imagen: "./assets/productos_procesados/impresiones/imanes.jpg"
        },
        {
          id: "imp-cuadros",
          nombre: "Cuadros",
          precio: 100.00,
          tamanoProducto: "A4",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/impresiones/cuadros.jpg?v=7"
        }
      ]
    },

    /* ==================== 5. EXTRA (6 productos) ==================== */
    {
      id: "extra",
      menuLabel: "Extra",
      categoria: "Extra",
      tituloPagina: "Extra · Tazas y Lámparas",
      subtituloPagina: "Tazas sublimadas y lámparas LED grabadas",
      carpetaImagenes: "assets/productos/extra/",
      plantilla: "catalogo-grid",
      tema: "rayitas-rojas",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "ext-tazas",
          nombre: "Tazas",
          precio: 50.00,
          tamanoProducto: "",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/extra/tazas.jpg"
        },
        {
          id: "ext-tazas-color",
          nombre: "Tazas de Color",
          precio: 75.00,
          tamanoProducto: "",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/extra/taza_de_color.png",
          esRecorte: true
        },
        {
          id: "ext-lamparas",
          nombre: "Lámparas Acrílico con Base LED",
          precio: 420.00,
          tamanoProducto: "",
          tamanoDiseno: "",
          materialDiseno: "Grabado",
          imagen: "./assets/productos_procesados/extra/lampara.jpg"
        }
      ]
    },
    {
      id: "extra-2",
      menuLabel: null,
      categoria: "Extra",
      tituloPagina: "Extra · Regalos y Promocionales",
      subtituloPagina: "Joyeros, llaveros y plumas personalizadas",
      carpetaImagenes: "assets/productos/extra/",
      plantilla: "catalogo-grid",
      tema: "onda-verde",
      nota: "Imagen de referencia · Todo es 100% personalizable",
      productos: [
        {
          id: "ext-joyeros",
          nombre: "Joyeros",
          precio: 95.00,
          tamanoProducto: "",
          tamanoDiseno: "",
          materialDiseno: "Vinil",
          imagen: "./assets/productos_procesados/extra/joyero.jpg"
        },
        {
          id: "ext-llaveros",
          nombre: "Llaveros",
          precio: 65.00,
          tamanoProducto: "",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/extra/llaveros.jpg"
        },
        {
          id: "ext-plumas",
          nombre: "Plumas",
          precio: 45.00,
          tamanoProducto: "Mínimo 10 pzs",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/extra/plumas.jpg"
        },
        {
          id: "ext-mousepad",
          nombre: "Mousepad",
          precio: 80.00,
          tamanoProducto: "18 cm x 19 cm",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/extra/mousepad.jpg?v=7"
        },
        {
          id: "ext-rompecabezas",
          nombre: "Rompecabezas",
          precio: 96.00,
          tamanoProducto: "A4",
          tamanoDiseno: "",
          materialDiseno: "Sublimación",
          imagen: "./assets/productos_procesados/extra/rompecabezas.jpg?v=7"
        },
        {
          id: "ext-tatuajes",
          nombre: "Tatuajes Temporales",
          precio: 70.00,
          tamanoProducto: "Plantilla A4",
          tamanoDiseno: "",
          materialDiseno: "",
          imagen: "./assets/productos_procesados/extra/tatuajes.jpg?v=7"
        }
      ]
    },

    /* ==================== 6. KITS (solo imagen, por cotizar) ==================== */
    {
      id: "kits",
      menuLabel: "Kits",
      categoria: "Kits",
      tituloPagina: "Kits Navideños",
      subtituloPagina: "El costo se cotiza dependiendo de los productos que quieras incluir",
      plantilla: "kits"
    },

    /* ==================== 7. GALERÍA: CONOCE LO QUE HEMOS HECHO ==================== */
    {
      id: "galeria",
      menuLabel: "Nuestro trabajo",
      categoria: "Galería",
      tituloPagina: "Conoce lo que hemos hecho",
      subtituloPagina: "Ideas, acabados y referencias visuales de nuestros personalizados",
      plantilla: "galeria"
    },

    {
      id: "cierre",
      menuLabel: "Contacto",
      plantilla: "contraportada"
    }
  ]
};
