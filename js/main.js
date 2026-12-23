'use strict';

const RED_COLOR = '#ff0000';
const FIREBASE_ORDERS_URL = 'https://burger-quiz-93733-default-rtdb.europe-west1.firebasedatabase.app/orders.json';

const cartButton = document.querySelector('#cart-button');
const modal = document.querySelector('.modal');
const close = document.querySelector('.close');

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');

const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const rating = document.querySelector('.menu .rating');
const minPrice = document.querySelector('.menu .price');
const category = document.querySelector('.menu .category');
const inputSearch = document.querySelector('.input-search');
const inputAddress = document.querySelector('.input-address');
const modalBody = document.querySelector('.modal-cart .modal-body');
const modalPrice = document.querySelector('.modal-pricetag');
const buttonClearCart = document.querySelector('.clear-cart');
const buttonOrder = document.querySelector('.button-order');
const orderPhoneInput = document.querySelector('#order-phone');

let login = localStorage.getItem('gloDelivery');

const cart = JSON.parse(localStorage.getItem('gloDeliveryCart')) || [];

const saveCart = () => {
    localStorage.setItem('gloDeliveryCart', JSON.stringify(cart));
};

const getData = async function (url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
    }
    return await response.json();
};

const sendOrder = async function (orderData) {
    const response = await fetch(FIREBASE_ORDERS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
    });

    if (!response.ok) {
        throw new Error(`Помилка відправки замовлення, статус ${response.status}`);
    }

    return await response.json();
};

const toggleModal = () => {
    orderPhoneInput.style.border = '';
    modal.classList.toggle('is-open');

    if (modal.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
};

const toggleModalAuth = () => {
    loginInput.style.border = '';
    passwordInput.style.border = '';
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
};

const returnMain = () => {
    containerPromo.classList.remove('hide');
    restaurants.classList.remove('hide');
    menu.classList.add('hide');
    inputSearch.value = '';
};

const authorized = () => {
    const logOut = () => {
        login = null;
        localStorage.removeItem('gloDelivery');
        buttonAuth.style.display = '';
        userName.style.display = '';
        buttonOut.style.display = '';
        cartButton.style.display = '';
        userName.textContent = '';
        logInForm.reset();
        buttonOut.removeEventListener('click', logOut);
        returnMain();
        checkAuth();
    };

    userName.textContent = login;
    buttonAuth.style.display = 'none';
    userName.style.display = 'inline';
    buttonOut.style.display = 'flex';
    cartButton.style.display = 'flex';
    buttonOut.addEventListener('click', logOut);
};

const notAuthorized = () => {
    const logIn = (event) => {
        event.preventDefault();

        const loginValue = loginInput.value.trim();
        const passwordValue = passwordInput.value.trim();

        if (!loginValue) {
            loginInput.style.border = '2px solid red';
            loginInput.value = '';
        } else {
            loginInput.style.border = '';
        }

        if (!passwordValue) {
            passwordInput.style.border = '2px solid red';
            passwordInput.value = '';
        } else {
            passwordInput.style.border = '';
        }

        if (loginValue && passwordValue) {
            login = loginValue;
            localStorage.setItem('gloDelivery', login);
            toggleModalAuth();
            buttonAuth.removeEventListener('click', toggleModalAuth);
            closeAuth.removeEventListener('click', toggleModalAuth);
            logInForm.removeEventListener('submit', logIn);
            logInForm.reset();
            checkAuth();
        }
    };

    buttonAuth.addEventListener('click', toggleModalAuth);
    closeAuth.addEventListener('click', toggleModalAuth);
    logInForm.addEventListener('submit', logIn);
};

const checkAuth = () => {
    if (login) {
        authorized();
    } else {
        notAuthorized();
    }
};

const createCardRestaurant = ({
    image,
    kitchen,
    name,
    price,
    products,
    stars,
    time_of_delivery: timeOfDelivery,
}) => {
    const card = `
        <a class="card card-restaurant" data-products="${products}" data-name="${name}" data-stars="${stars}" data-price="${price}" data-kitchen="${kitchen}">
            <img src="${image}" alt="${name}" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">${name}</h3>
                    <span class="card-tag tag">${timeOfDelivery} хв</span>
                </div>
                <div class="card-info">
                    <div class="rating">${stars}</div>
                    <div class="price">Від ${price} ₴</div>
                    <div class="category">${kitchen}</div>
                </div>
            </div>
        </a>
    `;

    cardsRestaurants.insertAdjacentHTML('beforeend', card);
};

const createCardGood = ({ description, id, image, name, price }) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.id = id;

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="${name}" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart" id="${id}">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);

    cardsMenu.insertAdjacentElement('beforeend', card);
};

const openGoods = (event) => {
    const target = event.target;
    const restaurant = target.closest('.card-restaurant');

    if (restaurant) {
        if (login) {
            const { products, name, stars, price, kitchen } = restaurant.dataset;

            cardsMenu.textContent = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');

            restaurantTitle.textContent = name;
            rating.style.display = '';
            minPrice.style.display = '';
            rating.textContent = stars;
            minPrice.textContent = `Від ${price} ₴`;
            category.textContent = kitchen;

            getData(`./db/${products}`).then((data) => {
                data.forEach(createCardGood);
            });
        } else {
            toggleModalAuth();
        }
    }
};

const addToCart = (event) => {
    const target = event.target;
    const buttonAddToCart = target.closest('.button-add-cart');

    if (buttonAddToCart) {
        if (!login) {
            toggleModalAuth();
            return;
        }

        const card = target.closest('.card');
        const title = card.querySelector('.card-title-reg').textContent;
        const cost = card.querySelector('.card-price').textContent;
        const id = buttonAddToCart.id;

        const food = cart.find((item) => item.id === id);

        if (food) {
            food.count += 1;
        } else {
            cart.push({
                id,
                title,
                cost,
                count: 1,
            });
        }

        saveCart();
    }
};

const renderCart = () => {
    modalBody.textContent = '';

    cart.forEach(({ id, title, cost, count }) => {
        const itemCart = `
            <div class="food-row">
                <span class="food-name">${title}</span>
                <strong class="food-price">${cost}</strong>
                <div class="food-counter">
                    <button class="counter-button counter-minus" data-id="${id}">-</button>
                    <span class="counter">${count}</span>
                    <button class="counter-button counter-plus" data-id="${id}">+</button>
                </div>
            </div>
        `;

        modalBody.insertAdjacentHTML('afterbegin', itemCart);
    });

    const totalPrice = cart.reduce((result, item) => {
        return result + parseFloat(item.cost) * item.count;
    }, 0);

    modalPrice.textContent = totalPrice + ' ₴';
};

const changeCount = (event) => {
    const target = event.target;

    if (target.classList.contains('counter-button')) {
        const food = cart.find((item) => item.id === target.dataset.id);

        if (target.classList.contains('counter-minus')) {
            food.count--;
            if (food.count === 0) {
                cart.splice(cart.indexOf(food), 1);
            }
        }

        if (target.classList.contains('counter-plus')) {
            food.count++;
        }

        saveCart();
        renderCart();
    }
};

const handleOrder = () => {
    if (cart.length === 0) {
        modalBody.textContent = 'Кошик порожній. Додайте страви перед оформленням замовлення.';
        return;
    }

    const phone = orderPhoneInput.value.trim();

    if (!phone) {
        orderPhoneInput.style.border = '2px solid red';
        orderPhoneInput.value = '';
        return;
    }

    const totalPrice = cart.reduce((result, item) => {
        return result + parseFloat(item.cost) * item.count;
    }, 0);

    const orderData = {
        user: login,
        phone: phone,
        address: inputAddress.value.trim() || 'Не вказано',
        items: cart.map((item) => ({ ...item })),
        totalPrice: totalPrice + ' ₴',
        createdAt: new Date().toLocaleString('uk-UA'),
    };

    buttonOrder.disabled = true;

    sendOrder(orderData)
        .then((result) => {
            console.log('Замовлення збережено у Firebase:', result, orderData);
            cart.length = 0;
            saveCart();
            orderPhoneInput.value = '';
            modalPrice.textContent = '0 ₴';
            modalBody.textContent = '';

            const msg = document.createElement('p');
            msg.className = 'order-success';
            msg.textContent = "Дякуємо! Ваше замовлення оформлено. Наш менеджер скоро зв'яжеться з вами.";
            modalBody.appendChild(msg);

            setTimeout(() => {
                if (modal.classList.contains('is-open')) {
                    toggleModal();
                }
            }, 2500);
        })
        .catch((err) => {
            console.error(err);
            modalBody.textContent = 'Помилка відправки замовлення. Спробуйте ще раз.';
        })
        .finally(() => {
            buttonOrder.disabled = false;
        });
};

const init = () => {
    getData('./db/partners.json').then((data) => {
        data.forEach(createCardRestaurant);
    });

    cartButton.addEventListener('click', () => {
        renderCart();
        toggleModal();
    });

    buttonClearCart.addEventListener('click', () => {
        cart.length = 0;
        saveCart();
        orderPhoneInput.value = '';
        orderPhoneInput.style.border = '';
        renderCart();
    });

    buttonOrder.addEventListener('click', handleOrder);

    orderPhoneInput.addEventListener('input', () => {
        orderPhoneInput.style.border = '';
    });

    modalBody.addEventListener('click', changeCount);
    cardsMenu.addEventListener('click', addToCart);
    close.addEventListener('click', toggleModal);
    cardsRestaurants.addEventListener('click', openGoods);
    logo.addEventListener('click', returnMain);

    inputSearch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.charCode === 13) {
            const value = event.target.value.trim();

            if (!value) {
                event.target.style.backgroundColor = RED_COLOR;
                event.target.value = '';
                setTimeout(() => {
                    event.target.style.backgroundColor = '';
                }, 1500);
                return;
            }

            const searchValue = value.toLowerCase();

            getData('./db/partners.json')
                .then((data) => {
                    return data.map((partner) => partner.products);
                })
                .then((linksProduct) => {
                    cardsMenu.textContent = '';

                    containerPromo.classList.add('hide');
                    restaurants.classList.add('hide');
                    menu.classList.remove('hide');

                    restaurantTitle.textContent = 'Результат пошуку';
                    rating.textContent = '';
                    minPrice.textContent = '';
                    rating.style.display = 'none';
                    minPrice.style.display = 'none';
                    category.textContent = 'Різна кухня';

                    return Promise.all(linksProduct.map((link) => getData(`./db/${link}`)));
                })
                .then((allData) => {
                    const allGoods = allData.flat();
                    const resultSearch = allGoods.filter((item) => {
                        const name = item.name.toLowerCase();
                        return name.includes(searchValue);
                    });

                    if (resultSearch.length === 0) {
                        const notFound = document.createElement('p');
                        notFound.textContent = `За запитом "${value}" нічого не знайдено.`;
                        cardsMenu.appendChild(notFound);
                        return;
                    }

                    resultSearch.forEach(createCardGood);
                })
                .catch((err) => {
                    cardsMenu.textContent = 'Помилка завантаження даних пошуку.';
                    console.error(err);
                });
        }
    });

    loginInput.addEventListener('input', () => {
        loginInput.style.border = '';
    });

    passwordInput.addEventListener('input', () => {
        passwordInput.style.border = '';
    });

    modalAuth.addEventListener('click', (event) => {
        if (event.target.classList.contains('is-open')) {
            toggleModalAuth();
        }
    });

    modal.addEventListener('click', (event) => {
        if (event.target.classList.contains('is-open')) {
            toggleModal();
        }
    });

    checkAuth();
};

init();
