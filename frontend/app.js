const apiUrl = "http://127.0.0.1:8000";

// DOM elements
const productList = document.getElementById("product-list");
const productForm = document.getElementById("product-form");
const productIdInput = document.getElementById("product-id");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const quantityInput = document.getElementById("quantity");
const messageEl = document.getElementById("message");
const refreshBtn = document.getElementById("refresh-btn");
const loadingEl = document.getElementById("loading");
const productsTable = document.getElementById("products-table");
const getBtn = document.getElementById("get-btn");
const addBtn = document.getElementById("add-btn");
const updateBtn = document.getElementById("update-btn");
const clearBtn = document.getElementById("clear-btn");

// Track next available ID
let nextId = 1;

// Show messages
function showMessage(msg, color = "green") {
    messageEl.textContent = msg;
    messageEl.style.color = color;
    setTimeout(() => (messageEl.textContent = ""), 3000);
}

// Validate form input
function validateForm(name, price, quantity) {
    if (!name || name.trim() === "") {
        showMessage("Name is required", "red");
        return false;
    }
    if (isNaN(price) || price <= 0) {
        showMessage("Price must be a positive number", "red");
        return false;
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
        showMessage("Quantity must be a non-negative integer", "red");
        return false;
    }
    return true;
}

// Load all products
async function loadProducts() {
    loadingEl.style.display = "block";
    productsTable.style.display = "none";

    try {
        const res = await fetch(`${apiUrl}/products`);
        const products = await res.json();

        // Set next ID based on max existing ID
        const ids = products.map(p => p.id);
        nextId = ids.length > 0 ? Math.max(...ids) + 1 : 1;

        productList.innerHTML = "";
        products.forEach((p) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td>${p.price}</td>
                <td>${p.quantity}</td>
                <td>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </td>
            `;
            tr.querySelector(".edit-btn").onclick = () => populateForm(p);
            tr.querySelector(".delete-btn").onclick = () => deleteProduct(p.id);
            productList.appendChild(tr);
        });

        loadingEl.style.display = "none";
        productsTable.style.display = "table";
    } catch (err) {
        console.error("Error loading products:", err);
        loadingEl.textContent = "Failed to load products!";
    }
}

// Get product by ID
async function getProductById(id) {
    try {
        const res = await fetch(`${apiUrl}/product/${id}`);
        if (res.ok) {
            const product = await res.json();
            populateForm(product);
            showMessage(`Product ${product.name} loaded successfully!`);
        } else {
            showMessage("Product not found!", "red");
        }
    } catch (err) {
        console.error("Error getting product:", err);
        showMessage("Error getting product!", "red");
    }
}

// Populate form with product data
function populateForm(product) {
    productIdInput.value = product.id;
    nameInput.value = product.name;
    priceInput.value = product.price;
    quantityInput.value = product.quantity;
    // Show update button, hide add button
    addBtn.style.display = "none";
    updateBtn.style.display = "inline-block";
}

// Clear form
function clearForm() {
    productForm.reset();
    // Show add button, hide update button
    addBtn.style.display = "inline-block";
    updateBtn.style.display = "none";
}

// Add new product
productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = parseInt(productIdInput.value) || nextId;
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const quantity = parseInt(quantityInput.value);

    if (!validateForm(name, price, quantity)) return;

    try {
        const res = await fetch(`${apiUrl}/product`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, name, price, quantity }),
        });

        if (res.ok) {
            showMessage(`Product ${name} added successfully!`);
            nextId = Math.max(nextId, id) + 1;
        } else {
            const err = await res.json();
            showMessage(err.detail || "Failed to add product!", "red");
        }

        clearForm();
        loadProducts();
    } catch (err) {
        console.error(err);
        showMessage("Error occurred!", "red");
    }
});

// Update existing product
async function updateProduct() {
    const id = parseInt(productIdInput.value);
    const name = nameInput.value.trim();
    const price = parseFloat(priceInput.value);
    const quantity = parseInt(quantityInput.value);

    if (!validateForm(name, price, quantity)) return;

    try {
        const res = await fetch(`${apiUrl}/product?id=${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, name, price, quantity }),
        });

        if (res.ok) {
            const result = await res.text();
            showMessage(`Product ${name} updated successfully!`);
        } else {
            const err = await res.text();
            showMessage(err || "Failed to update product!", "red");
        }

        clearForm();
        loadProducts();
    } catch (err) {
        console.error(err);
        showMessage("Error occurred!", "red");
    }
}

// Delete product
async function deleteProduct(id) {
    try {
        const res = await fetch(`${apiUrl}/product?id=${id}`, { 
            method: "DELETE"
        });
        if (res.ok) {
            showMessage("Product deleted successfully!");
            loadProducts();
        } else {
            showMessage("Failed to delete product!", "red");
        }
    } catch (err) {
        console.error(err);
        showMessage("Error deleting product!", "red");
    }
}

// Get button
getBtn.addEventListener("click", () => {
    const id = parseInt(productIdInput.value);
    if (id) {
        getProductById(id);
    } else {
        showMessage("Please enter a valid ID", "red");
    }
});

// Update button
updateBtn.addEventListener("click", updateProduct);

// Clear button
clearBtn.addEventListener("click", clearForm);

// Refresh button
refreshBtn.addEventListener("click", loadProducts);

// Load products on DOM ready
document.addEventListener("DOMContentLoaded", loadProducts);
