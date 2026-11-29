
// FOOD MENU DATA
const foods = [
    {
        id: 1,
        name: "Pizza",
        category: "Pizza",
        price: 249,
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=500"
    },
    {
        id: 2,
        name: "Cheese Burger",
        category: "Burger",
        price: 149,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"
    },
    {
        id: 3,
        name: "Hyderabadi Biryani",
        category: "Biryani",
        price: 199,
        image: "https://images.unsplash.com/photo-1563379091339-03246963d96c?w=500"
    },
    {
        id: 4,
        name: "Chocolate Brownie",
        category: "Dessert",
        price: 99,
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500"
    },
    {
        id: 5,
        name: "Strawberry Cake",
        category: "Dessert",
        price: 129,
        image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500"
    },
    {
        id: 6,
        name: "Fresh Lime Soda",
        category: "Drinks",
        price: 69,
        image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?w=500"
    }
];

// LOAD SAVED CART
let cart = JSON.parse(localStorage.getItem("freshbiteCart")) || [];

let orders = JSON.parse(localStorage.getItem("freshbiteOrders")) || [];

let latestOrder = JSON.parse(localStorage.getItem("freshbiteLatest")) || null;

let selectedCategory = "All";

// DISPLAY FOOD
function displayFoods() {

    const container = document.getElementById("food-container");

    const search = document.getElementById("search").value.toLowerCase();

    const filtered = foods.filter(food => {

        const categoryMatch =
            selectedCategory === "All" ||
            food.category === selectedCategory;

        const searchMatch =
            food.name.toLowerCase().includes(search);

        return categoryMatch && searchMatch;
    });

    if (filtered.length === 0) {
        container.innerHTML = "<p>No food found.</p>";
        return;
    }

    container.innerHTML = filtered.map(food => `
        <div class="food-card">

            <img src="${food.image}" alt="${food.name}"
                 onerror="this.src='https://placehold.co/500x300?text=Food'">

            <h3>${food.name}</h3>

            <p>₹${food.price}</p>

            <button onclick="addToCart(${food.id})">
                Add to Cart
            </button>

        </div>
    `).join("");
}

// ADD TO CART
function addToCart(id) {

    const item = cart.find(food => food.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert("Food added successfully!");
}

// SAVE CART
function saveCart() {
    localStorage.setItem("freshbiteCart", JSON.stringify(cart));
}

// DISPLAY CART
function displayCart() {

    const container = document.getElementById("cart-items");

    let subtotal = 0;
    let count = 0;

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
    } else {

        container.innerHTML = cart.map(item => {

            const food = foods.find(f => f.id === item.id);

            const itemTotal = food.price * item.quantity;

            subtotal += itemTotal;
            count += item.quantity;

            return `
                <div class="cart-row">

                    <strong>${food.name}</strong>

                    <span>₹${itemTotal}</span>

                    <div>
                        <button onclick="changeQuantity(${food.id}, -1)">−</button>
                        ${item.quantity}
                        <button onclick="changeQuantity(${food.id}, 1)">+</button>
                    </div>

                    <button onclick="removeItem(${food.id})">
                        Remove
                    </button>

                </div>
            `;

        }).join("");
    }

    const delivery = cart.length > 0 ? 30 : 0;

    document.getElementById("subtotal").innerText = "₹" + subtotal;

    document.getElementById("delivery").innerText = "₹" + delivery;

    document.getElementById("total").innerText =
        "₹" + (subtotal + delivery);

    document.getElementById("cart-count").innerText = count;
}

// CHANGE QUANTITY
function changeQuantity(id, amount) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(food => food.id !== id);
    }

    saveCart();
    displayCart();
}

// REMOVE ITEM
function removeItem(id) {

    cart = cart.filter(food => food.id !== id);

    saveCart();
    displayCart();
}

// PLACE ORDER
function placeOrder() {

    if (cart.length === 0) {
        alert("Please add food to your cart!");
        return;
    }

    const subtotal = cart.reduce((sum, item) => {
        const food = foods.find(f => f.id === item.id);
        return sum + food.price * item.quantity;
    }, 0);

    const order = {
        orderId: "FB" + Date.now().toString().slice(-6),
        items: cart.map(item => ({...item})),
        total: subtotal + 30,
        status: 0,
        date: new Date().toLocaleString()
    };

    orders.unshift(order);

    latestOrder = order;

    localStorage.setItem("freshbiteOrders", JSON.stringify(orders));
    localStorage.setItem("freshbiteLatest", JSON.stringify(latestOrder));

    cart = [];

    saveCart();
    displayCart();
    displayTracking();
    displayHistory();

    alert("Your order has been placed successfully!");

    document.getElementById("tracking").scrollIntoView({
        behavior: "smooth"
    });
}

// DISPLAY ORDER TRACKING
function displayTracking() {

    const container = document.getElementById("tracking-info");

    if (!latestOrder) {
        container.innerHTML = "<p>No order placed yet.</p>";
        return;
    }

    const steps = [
        "Order Placed",
        "Preparing Food",
        "Ready for Pickup"
    ];

    container.innerHTML = `
        <div class="history-card">
            <h3>Order #${latestOrder.orderId}</h3>

            <p>Total: ₹${latestOrder.total}</p>

            <p>Status: ${steps[latestOrder.status]}</p>

            <div>
                ${steps.map((step, index) => `
                    <span class="track-step ${index <= latestOrder.status ? "done" : ""}">
                        ${index <= latestOrder.status ? "✓ " : ""}
                        ${step}
                    </span>
                `).join("")}
            </div>
        </div>
    `;
}

// DISPLAY ORDER HISTORY
function displayHistory() {

    const container = document.getElementById("order-history");

    if (orders.length === 0) {
        container.innerHTML = "<p>No previous orders.</p>";
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="history-card">
            <h3>Order #${order.orderId}</h3>
            <p>Total Amount: ₹${order.total}</p>
            <p>Date: ${order.date}</p>
            <p>Items: ${order.items.length}</p>
        </div>
    `).join("");
}

// CHANGE ORDER STATUS FOR PROJECT DEMO
function advanceOrderStatus() {

    if (!latestOrder || latestOrder.status >= 2) {
        return;
    }

    latestOrder.status++;

    orders[0] = latestOrder;

    localStorage.setItem("freshbiteLatest", JSON.stringify(latestOrder));
    localStorage.setItem("freshbiteOrders", JSON.stringify(orders));

    displayTracking();
    displayHistory();
}

// CATEGORY FILTER
document.querySelectorAll(".category").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".category").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        selectedCategory = this.dataset.category;

        displayFoods();
    });
});

// SEARCH FOOD
document.getElementById("search").addEventListener("input", displayFoods);

// INITIAL DISPLAY
displayFoods();
displayCart();
displayTracking();
displayHistory();

// Demo tracking: advance status every 15 seconds while a page is open
setInterval(advanceOrderStatus, 15000);
