// 1. VARIABLES PRINCIPALES Y DATOS INICIALES DE ALIMENTOS
const registros = [
    {
        codigo: 'ALI-001',
        nombre: 'Arroz Blanco Premium 500g',
        categoria: 'Granos y Cereales',
        precio: '2500',
        cantidad: '120',
        tipo: 'Empacado',
        activo: true,
        detalle: 'Arroz blanco excelso de primera calidad'
    },
    {
        codigo: 'ALI-002',
        nombre: 'Fideo Cabello de Ángel 250g',
        categoria: 'Pastas',
        precio: '1800',
        cantidad: '85',
        tipo: 'Empacado',
        activo: true,
        detalle: 'Pasta fina de trigo fortificado'
    },
    {
        codigo: 'ALI-003',
        nombre: 'Aceite Vegetal 1000ml',
        categoria: 'Aceites y Grasas',
        precio: '4500',
        cantidad: '60',
        tipo: 'Empacado',
        activo: true,
        detalle: 'Botella de aceite vegetal multiusos'
    }
];

const form = document.querySelector('#producto');
const estado = document.querySelector('#estado');
const tabla = document.querySelector('#registros');
const dialogo = document.querySelector('#confirmacion');
const mensajeDialogo = document.querySelector('#mensaje-dialogo');

let indiceSeleccionado = -1;
let accionPendiente = null;

function mostrarMensaje(texto, tipo = 'info') {
    estado.textContent = texto;
    estado.className = tipo;
}

// 2. MOSTRAR LOS PRODUCTOS EN LA TABLA
function mostrarRegistros() {
    tabla.innerHTML = '';

    registros.forEach((producto, indice) => {
        const fila = document.createElement('tr');
        if (indice === indiceSeleccionado) {
            fila.classList.add('seleccionada');
        }

        const valores = [
            producto.codigo,
            producto.nombre,
            producto.categoria,
            producto.precio,
            producto.cantidad,
            producto.tipo
        ];

        valores.forEach(valor => {
            const celda = document.createElement('td');
            celda.textContent = valor;
            fila.appendChild(celda);
        });

        // Columna Estado
        const celdaEstado = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = producto.activo ? 'badge-activo' : 'badge-inactivo';
        badge.textContent = producto.activo ? 'Activo' : 'Inactivo';
        celdaEstado.appendChild(badge);
        fila.appendChild(celdaEstado);

        // Columna Acciones
        const celdaAcciones = document.createElement('td');
        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'btn-tabla';
        btnEditar.textContent = 'Editar';
        btnEditar.addEventListener('click', (e) => {
            e.stopPropagation();
            seleccionarProducto(indice, true);
        });

        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.className = 'btn-tabla';
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.addEventListener('click', (e) => {
            e.stopPropagation();
            indiceSeleccionado = indice;
            solicitarConfirmacion('eliminar', `¿Desea eliminar el producto "${producto.nombre}"?`);
        });

        celdaAcciones.append(btnEditar, btnEliminar);
        fila.appendChild(celdaAcciones);

        // Seleccionar un producto al pulsar su fila
        fila.addEventListener('click', () => {
            seleccionarProducto(indice, true);
        });

        tabla.appendChild(fila);
    });
}

function seleccionarProducto(indice, cargarEnFormulario = false) {
    indiceSeleccionado = indice;
    mostrarRegistros();

    const producto = registros[indice];
    if (cargarEnFormulario) {
        form.elements.codigo.value = producto.codigo;
        form.elements.nombre.value = producto.nombre;
        form.elements.precio.value = producto.precio;
        form.elements.cantidad.value = producto.cantidad;
        form.elements.categoria.value = producto.categoria;
        form.elements.tipo.value = producto.tipo;
        form.elements.activo.checked = producto.activo;
        form.elements.detalle.value = producto.detalle || '';
        mostrarMensaje('Modifique los datos y pulse Guardar.', 'info');
    } else {
        mostrarMensaje('Producto seleccionado: ' + producto.nombre, 'info');
    }
}

// 3. GUARDAR O ACTUALIZAR PRODUCTOS
form.addEventListener('submit', evento => {
    evento.preventDefault();

    const datos = Object.fromEntries(new FormData(form));
    datos.codigo = datos.codigo.trim();
    datos.nombre = datos.nombre.trim();
    datos.activo = form.elements.activo.checked;

    if (!datos.codigo || !datos.nombre) {
        mostrarMensaje('Complete el código y el nombre del producto.', 'error');
        return;
    }

    // Evitar códigos duplicados
    const duplicado = registros.some((producto, indice) =>
        producto.codigo.toLowerCase() === datos.codigo.toLowerCase() &&
        indice !== indiceSeleccionado
    );

    if (duplicado) {
        mostrarMensaje('Ese código ya existe.', 'error');
        return;
    }

    if (indiceSeleccionado === -1) {
        registros.push(datos);
        mostrarMensaje('Producto registrado correctamente.', 'exito');
    } else {
        registros[indiceSeleccionado] = datos;
        mostrarMensaje('Producto actualizado correctamente.', 'exito');
    }

    indiceSeleccionado = -1;
    form.reset();
    form.elements.activo.checked = true;
    mostrarRegistros();
});

// 4. CONFIRMACIÓN MODAL (LIMPIAR O ELIMINAR)
function solicitarConfirmacion(accion, texto) {
    accionPendiente = accion;
    mensajeDialogo.textContent = texto;
    dialogo.returnValue = 'cancelar';
    dialogo.showModal();
}

document.querySelector('#limpiar').addEventListener('click', () => {
    solicitarConfirmacion('limpiar', '¿Desea limpiar los campos del formulario?');
});

dialogo.addEventListener('close', () => {
    if (dialogo.returnValue !== 'confirmar') return;

    if (accionPendiente === 'limpiar') {
        form.reset();
        form.elements.activo.checked = true;
        indiceSeleccionado = -1;
        mostrarRegistros();
        mostrarMensaje('Formulario limpiado.', 'info');
    } else if (accionPendiente === 'eliminar' && indiceSeleccionado !== -1) {
        registros.splice(indiceSeleccionado, 1);
        indiceSeleccionado = -1;
        form.reset();
        form.elements.activo.checked = true;
        mostrarRegistros();
        mostrarMensaje('Producto eliminado del inventario.', 'exito');
    }
    accionPendiente = null;
});

// 5. ACCIONES DE MENÚ Y BARRA DE HERRAMIENTAS
document.querySelectorAll('[data-accion]').forEach(boton => {
    boton.addEventListener('click', () => {
        switch (boton.dataset.accion) {
            case 'nuevo':
                solicitarConfirmacion('limpiar', '¿Desea iniciar un nuevo registro y limpiar el formulario?');
                break;

            case 'guardar':
                form.requestSubmit();
                break;

            case 'ayuda':
                mostrarMensaje('Complete los datos del alimento (código, nombre, precio, cantidad y categoría) y pulse Guardar Producto.', 'info');
                break;

            case 'editar':
                if (indiceSeleccionado === -1) {
                    mostrarMensaje('Seleccione un producto de la tabla para editar.', 'error');
                    break;
                }
                seleccionarProducto(indiceSeleccionado, true);
                break;

            case 'eliminar':
                if (indiceSeleccionado === -1) {
                    mostrarMensaje('Seleccione un producto de la tabla para eliminar.', 'error');
                    break;
                }
                solicitarConfirmacion('eliminar', `¿Desea eliminar el producto "${registros[indiceSeleccionado].nombre}"?`);
                break;
        }
    });
});

// Cargar tabla inicial
mostrarRegistros();