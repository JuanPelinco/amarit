// --- Menú Hamburguesa ---
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const icon = hamburger.querySelector('i');
    if (navLinks.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Cerrar menú al hacer clic en un enlace
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.querySelector('i').classList.replace('fa-times', 'fa-bars');
    });
});

// --- Filtro de Catálogo ---
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        productCards.forEach(card => {
            if (filterValue === 'todos' || card.getAttribute('data-category') === filterValue) {
                card.style.display = 'block';
                card.style.animation = 'fadeIn 0.5s ease forwards';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// --- Carrito de Compras ---
const cartIcon = document.getElementById('cart-icon');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const closeCart = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const btnComprarWa = document.getElementById('btn-comprar-wa');

let carrito = [];

cartIcon.addEventListener('click', () => {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
});

closeCart.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

cartOverlay.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

const btnsAddCart = document.querySelectorAll('.btn-cotizar-producto');
btnsAddCart.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.product-card');
        const nombre = card.querySelector('h3').textContent;
        const precioStr = card.querySelector('.price').textContent;
        const precio = parseFloat(precioStr.replace('$', '').replace(',', ''));
        
        carrito.push({ nombre, precio });
        actualizarCarrito();
    });
});

function actualizarCarrito() {
    cartItemsContainer.innerHTML = '';
    let total = 0;

    carrito.forEach((item, index) => {
        total += item.precio;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.nombre}</h4>
                <p>$${item.precio.toFixed(2)}</p>
            </div>
            <button class="remove-item" onclick="eliminarDelCarrito(${index})"><i class="fas fa-trash"></i></button>
        `;
        cartItemsContainer.appendChild(div);
    });

    cartCount.textContent = carrito.length;
    cartTotalPrice.textContent = `$${total.toFixed(2)}`;
}

window.eliminarDelCarrito = function(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
}

btnComprarWa.addEventListener('click', () => {
    if (carrito.length === 0) return alert("Tu carrito está vacío.");
    
    const nombre = document.getElementById('cliente-nombre').value;
    const dni = document.getElementById('cliente-dni').value;
    const celular = document.getElementById('cliente-celular').value;
    const sede = document.getElementById('cliente-sede').value;
    const cumple = document.getElementById('cliente-cumple').value;

    if (!nombre || !dni || !celular || !sede) {
        return alert("Por favor, completa los datos de envío (Nombre, DNI, Celular y Sede) antes de enviar el pedido.");
    }

    let mensaje = "Hola AMARIT, deseo realizar el siguiente pedido:\n\n";
    let total = 0;
    
    carrito.forEach(item => {
        mensaje += `- ${item.nombre} ($${item.precio.toFixed(2)})\n`;
        total += item.precio;
    });
    
    mensaje += `\n*Total a pagar: $${total.toFixed(2)}*\n\n`;
    mensaje += `*Datos para envío:*\n`;
    mensaje += `- Nombre y apellidos: ${nombre}\n`;
    mensaje += `- DNI: ${dni}\n`;
    mensaje += `- Celular: ${celular}\n`;
    mensaje += `- Sede Shalom: ${sede}\n`;
    if (cumple) mensaje += `- Fecha de cumpleaños: ${cumple}\n`;
    
    const numeroWhatsApp = "51944201989";
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
    
    carrito = [];
    actualizarCarrito();
    
    document.getElementById('cliente-nombre').value = '';
    document.getElementById('cliente-dni').value = '';
    document.getElementById('cliente-celular').value = '';
    document.getElementById('cliente-sede').value = '';
    document.getElementById('cliente-cumple').value = '';
    document.getElementById('cliente-cumple').type = 'text';

    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

// --- Sistema de Reseñas Dinámico (Google Sheets + Carrusel + Cloudinary) ---
const apiURL = 'https://sheetdb.io/api/v1/swldlnc2pcrj9'; 
const formResena = document.getElementById('form-resena');
const carouselTrack = document.querySelector('.carousel-track');
const btnEnviar = document.getElementById('btn-enviar-resena');
const nextBtn = document.querySelector('.next-btn');
const prevBtn = document.querySelector('.prev-btn');

let cards = [];
let currentIndex = 0;

if (formResena) {
    document.addEventListener('DOMContentLoaded', cargarResenas);
    formResena.addEventListener('submit', async function(e) {
        e.preventDefault();
        btnEnviar.textContent = "Publicando..."; 
        
        const inputFoto = document.getElementById('resena-foto');
        let fotoUrl = 'assets/img/anonimo.png';

        const enviarDatosSheetDB = (url) => {
            const data = {
                data: [{
                    Nombre: document.getElementById('resena-nombre').value,
                    Estrellas: document.getElementById('resena-estrellas').value,
                    Comentario: document.getElementById('resena-comentario').value,
                    Tipo: 'Cliente Web',
                    Foto: url
                }]
            };

            fetch(apiURL, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then((response) => response.json())
            .then((data) => {
                btnEnviar.textContent = "Publicar Reseña";
                formResena.reset();
                cargarResenas(); 
            });
        };

        if (inputFoto.files && inputFoto.files[0]) {
            const formData = new FormData();
            formData.append('file', inputFoto.files[0]);
            formData.append('upload_preset', 'amarit_reviews');

            try {
                const res = await fetch('https://api.cloudinary.com/v1_1/dqii6gtwz/image/upload', {
                    method: 'POST',
                    body: formData
                });
                const cloudData = await res.json();
                fotoUrl = cloudData.secure_url; 
                enviarDatosSheetDB(fotoUrl);
            } catch (error) {
                console.error("Error al subir imagen:", error);
                enviarDatosSheetDB(fotoUrl); 
            }
        } else {
            enviarDatosSheetDB(fotoUrl);
        }
    });
}

function cargarResenas() {
    if (!carouselTrack) return;
    fetch(apiURL)
        .then(response => response.json())
        .then(data => {
            carouselTrack.innerHTML = ''; 
            data.forEach(resena => agregarResenaAlDOM(resena));
            
            cards = Array.from(carouselTrack.children); 
            currentIndex = 0; 
            updateCarousel();
            window.addEventListener('resize', updateCarousel);
        })
        .catch(error => console.error('Error cargando reseñas:', error));
}

function agregarResenaAlDOM(resena) {
    let estrellasHTML = '';
    for(let i=0; i<5; i++) {
        if(i < resena.Estrellas) estrellasHTML += '<i class="fas fa-star"></i>';
        else estrellasHTML += '<i class="far fa-star" style="color: #ffe4eb;"></i>';
    }
    
    const srcImagen = resena.Foto ? resena.Foto : 'assets/img/anonimo.png';
    
    const cardHTML = `
        <div class="review-card">
            <div class="stars">${estrellasHTML}</div>
            <p class="comment">"${resena.Comentario}"</p>
            <div class="reviewer">
                <img src="${srcImagen}" alt="Cliente">
                <div>
                    <h4>${resena.Nombre}</h4>
                    <span>${resena.Tipo}</span>
                </div>
            </div>
        </div>`;
    carouselTrack.insertAdjacentHTML('beforeend', cardHTML);
}

function updateCarousel() {
    if (!cards.length) return;
    const cardWidth = cards[0].getBoundingClientRect().width;
    const offset = currentIndex * (cardWidth + 20);
    carouselTrack.style.transform = `translateX(-${offset}px)`;
}

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        let visibleCards = 1;
        if(window.innerWidth > 768) visibleCards = 2;
        if(window.innerWidth > 1024) visibleCards = 3;
        
        if (currentIndex < cards.length - visibleCards) {
            currentIndex++;
            updateCarousel();
        }
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });
}

// --- Botón Volver Arriba ---
const backToTopBtn = document.getElementById('btn-back-to-top');
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        backToTopBtn.style.display = 'flex';
    } else {
        backToTopBtn.style.display = 'none';
    }

    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
    }
});

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Añadir keyframes dinámicamente para la animación de filtros
const style = document.createElement('style');
style.innerHTML = `
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}`;
document.head.appendChild(style);