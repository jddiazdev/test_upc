export const messages = {
  locale: "es-SV",
  timeZone: "America/El_Salvador",

  app: {
    name: "Catálogo UPC",
    tagline: "Administra los productos de tu catálogo en un solo lugar.",
    pageTitle: "Catálogo de Productos UPC",
    pageDescription: "Consulta y administra el catálogo de productos por código UPC.",
  },

  common: {
    loading: "Cargando…",
    save: "Guardar",
    saving: "Guardando…",
    cancel: "Cancelar",
    back: "Volver",
    edit: "Editar",
    delete: "Eliminar",
    deleting: "Eliminando…",
    view: "Ver",
    retry: "Intentar de nuevo",
    required: "obligatorio",
    optionalHint: "Opcional",
    close: "Cerrar",
    notAvailable: "—",
  },

  pagination: {
    summary: (from: number, to: number, total: number): string =>
      `Mostrando ${from}–${to} de ${total} resultados`,
    navLabel: "Paginación",
    previous: "Página anterior",
    next: "Página siguiente",
    goToPage: (page: number): string => `Ir a la página ${page}`,
    currentPage: (page: number): string => `Página ${page}, página actual`,
  },

  roles: {
    admin: "Administrador",
    manager: "Gerente",
  },

  header: {
    signedInAs: "Sesión iniciada como",
    logout: "Cerrar sesión",
    products: "Productos",
    readOnlyBadge: "Solo consulta",
  },

  login: {
    title: "Inicia sesión",
    subtitle: "Ingresa con tu usuario para ver el catálogo.",
    panelTitle: "Tu catálogo, siempre al día.",
    panelBody:
      "Consulta códigos, categorías y cambios recientes en un solo lugar, sin hojas de cálculo.",
    panelFooter: "Acceso solo para personal autorizado.",
    usernameLabel: "Usuario",
    usernamePlaceholder: "nombre@empresa.com",
    passwordLabel: "Contraseña",
    passwordPlaceholder: "Tu contraseña",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    submit: "Entrar",
    submitting: "Entrando…",
    welcome: (username: string): string => `¡Hola, ${username}!`,
    loggedOut: "Cerraste sesión correctamente.",
    sessionExpired: "Tu sesión terminó. Inicia sesión de nuevo para continuar.",
  },

  products: {
    title: "Productos",
    subtitle: "Consulta el catálogo y mantenlo al día.",
    newProduct: "Nuevo producto",
    searchLabel: "Buscar productos",
    searchPlaceholder: "Busca por nombre, código UPC o categoría",
    clearSearch: "Limpiar búsqueda",
    loadingList: "Cargando productos…",
    emptyTitle: "Aún no hay productos",
    emptyBody: "Cuando se registren productos aparecerán aquí.",
    emptyAdminBody: "Registra el primero para empezar a armar tu catálogo.",
    emptySearchTitle: "No encontramos coincidencias",
    emptySearchBody: (term: string): string =>
      `No hay productos que coincidan con “${term}”. Prueba con otra palabra o revisa el código.`,
    listErrorTitle: "No pudimos cargar los productos",
    columns: {
      description: "Producto",
      upcCode: "Código UPC",
      category: "Categoría",
      subCategory: "Subcategoría",
      dateAdded: "Fecha de alta",
      updatedDate: "Última modificación",
      actions: "Acciones",
    },
    detail: {
      title: "Detalle del producto",
      loading: "Cargando producto…",
      sectionClassification: "Clasificación",
      sectionAudit: "Registro de cambios",
      addedBy: "Registrado por",
      modifiedBy: "Modificado por",
      dateAdded: "Fecha de alta",
      updatedDate: "Última modificación",
      notFoundTitle: "No encontramos este producto",
      notFoundBody: "Puede que haya sido eliminado o que el enlace no sea correcto.",
      backToList: "Volver al listado",
    },
    form: {
      createTitle: "Nuevo producto",
      createSubtitle: "Completa los datos para registrarlo en el catálogo.",
      editTitle: "Editar producto",
      editSubtitle: "Actualiza los datos y guarda los cambios.",
      upcLabel: "Código UPC",
      upcHint: "12 dígitos, sin espacios ni guiones.",
      upcChecking: "Revisando que el código esté disponible…",
      upcAvailable: "Código disponible.",
      descriptionLabel: "Nombre del producto",
      descriptionPlaceholder: "Ej. Leche Entera 1L",
      categoryLabel: "Categoría",
      categoryPlaceholder: "Elige una categoría",
      subCategoryLabel: "Subcategoría",
      subCategoryPlaceholder: "Elige una subcategoría",
      subCategoryChooseCategoryFirst: "Primero elige una categoría",
      subCategoryLoading: "Cargando subcategorías…",
      catalogLoadError: "No pudimos cargar las categorías. Intenta de nuevo.",
      auditNotice:
        "La fecha y el usuario del registro se guardan automáticamente.",
      formErrorTitle: "No pudimos guardar el producto",
      forbiddenTitle: "No tienes permiso para esta acción",
      forbiddenBody:
        "Tu rol solo permite consultar el catálogo. Pide a un administrador que haga el cambio.",
    },
    notices: {
      created: "Producto creado correctamente.",
      updated: "Los cambios se guardaron correctamente.",
      deleted: "Producto eliminado.",
    },
    deleteDialog: {
      title: "¿Eliminar este producto?",
      body: (name: string): string =>
        `Vas a eliminar “${name}”. Esta acción no se puede deshacer.`,
      confirm: "Sí, eliminar",
      cancel: "No, conservar",
      errorTitle: "No pudimos eliminar el producto",
    },
  },

  fieldErrors: {
    required: "Este campo es obligatorio.",
    invalid_type: "El valor ingresado no es válido.",
    too_long: "El texto es demasiado largo.",
    out_of_range: "El valor está fuera del rango permitido.",
    not_allowed: "Este campo no se puede enviar.",
    invalid_upc_code: "El código UPC debe tener exactamente 12 dígitos.",
    upc_already_exists: "Este código UPC ya existe en el catálogo.",
    subcategory_not_in_category:
      "La subcategoría no pertenece a la categoría elegida.",
    category_not_found: "La categoría elegida ya no existe.",
    invalid: "El valor ingresado no es válido.",
  },

  errors: {
    invalid_credentials: "El usuario o la contraseña no son correctos.",
    invalid_token: "Tu sesión terminó. Inicia sesión de nuevo.",
    insufficient_role: "Tu rol no permite realizar esta acción.",
    product_not_found: "Este producto no existe o ya fue eliminado.",
    category_not_found: "La categoría indicada no existe.",
    upc_already_exists: "Ese código UPC ya existe en el catálogo.",
    subcategory_not_in_category:
      "La subcategoría no pertenece a la categoría elegida.",
    invalid_upc_code: "El código UPC debe tener exactamente 12 dígitos.",
    validation_failed: "Revisa los campos marcados e inténtalo de nuevo.",
    bad_request: "No pudimos procesar la solicitud. Revisa los datos.",
    route_not_found: "No encontramos lo que buscas.",
    network_error:
      "No logramos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    unexpected_response:
      "Recibimos una respuesta inesperada del servidor. Inténtalo de nuevo.",
    internal_error:
      "Ocurrió un problema de nuestro lado. Inténtalo en unos minutos.",
    unknown: "Algo salió mal. Inténtalo de nuevo.",
    referenceLabel: "Código de referencia para soporte:",
  },
} as const;

export type FieldErrorCode = keyof typeof messages.fieldErrors;
export type ErrorCode = keyof typeof messages.errors;
export type RoleName = keyof typeof messages.roles;
