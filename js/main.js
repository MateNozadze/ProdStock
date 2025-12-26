'use strict';
import { Product,DiscountedProduct } from './Product.js';
import { productCounter, getStockColor, validate } from './utils.js';


let products = [];
let currentFilter = 'all';
let currentSort = 'default'; 

async function fetchProducts() {//წამოვიროთ მონაცემები apiით
    try {
        const res = await fetch('https://fakestoreapi.com/products?limit=5');//5 პირველი პროდუქტი
        const data = await res.json();//ჯეისონით მიღება
        const newProducts = data.map(item => {//ახალი ოპიექტებეის შექმნა
            return new Product(
                item.title,      
                item.price,      
                'electronics',  
                10 
            );
        });       
        products.push(...newProducts);//მასიში დამატება 

         // 2. 0.2 წამში დავამატოთ 2 დამატებითი პროდუქტი
        await new Promise(resolve => setTimeout(resolve, 200));
        const extraProducts = [
            new Product("The Prince", 30, "books", 8),
            new Product("smartphone", 450, "electronics", 12)
        ];

        products.push(...extraProducts);

        render();//დავაბრუნოთ htmlში
    } catch (err) {
        console.error("Fetch error:", err);//შეცდომა დაბრუნდეს კონსოლში
    }
}
//სტატისტიკის განახლების ფუნქცია
function updateStats() {
    const total = products.length; // ყველა პროდუქტის საერთო რაოდენობა
    const inStock = products.filter(p => p.isInStock).length; //იმ პროდუქტების რაოდენობა, რომლებიც მარაგშია (stock > 0)
    const value = products.reduce((sum, p) => sum + p.calculateValue(), 0);// ყველა პროდუქტის საერთო ღირებულება

    document.getElementById('totalProducts').textContent = total;//DOM-ში "Total Products" მნიშვნელობის განახლება
    document.getElementById('inStockProducts').textContent = inStock;//DOM-ში "In Stock" პროდუქტების რაოდენობის ჩვენება
    document.getElementById('totalValue').textContent = `$${value.toFixed(2)}`;//DOM-ში პროდუქციის საერთო ღირებულების ჩვენება
}

//აბრუნებს გაფილტრულ პროდუქტების სიას
function getFilteredProducts() {
    //ძიების ველის მნიშვნელობის წამოღება
    const search = document.getElementById('searchInput').value.toLowerCase().trim();
    //პროდუქტების გაფილტვრა
    return products.filter(p => {
        //ამოწმებს ემთხვევა თუ არა პროდუქტის სახელი ძიების ტექსტს
        const matchesSearch = p.name.toLowerCase().includes(search);
        // ყველა პროდუქტი
        if (currentFilter === 'all') return matchesSearch;
        //იმ პროდუქტების ჩვენება რომელიც მარაგშია
        if (currentFilter === 'instock') return matchesSearch && p.stock > 0;
        // იმ პროდუქტებისჩვენება რომელიც მაარაგში არაა
        if (currentFilter === 'outofstock') return matchesSearch && p.stock === 0;
        //კატეგორიის მიხედვით ფილტრაცია
        return matchesSearch && p.category === currentFilter;
    });
}

//შევქმნათ ერთი პროდუქტის HMTL ჩარჩო
function createProductCard(product) {
    //შევქმნათ კონტეიენერი
    const card = document.createElement('div');

    //კლასი მიენიჭება იმის მიხედვით არის თუ არა პროდუქტი მარაგში
    card.className = `product-card ${!product.isInStock ? 'out-of-stock' : ''}`;

    //სტრუქტურის აგება: სახელი, არის თუ არა მარაგში რომ მივაწეროთ რაოდენობა აქვს თუ არა ფასდაკლება და ა.შ
    card.innerHTML = `
        <div class="product-title">${product.name}</div>
        <div class="product-price">
            ${product.stock > 0 
                ? `$${(product.calculateValue() / product.stock).toFixed(2)}` 
                : '<em>Out of Stock</em>'}

            ${product instanceof DiscountedProduct ? `
                <s class="original-price">$${product.price.toFixed(2)}</s>
                <span class="discount-badge">-${product.discount}%</span>
            ` : ''}
        </div>
        <div class="product-stock" style="color: ${getStockColor(product.stock)}">
            Stock: ${product.stock}
        </div>
        <div class="product-actions">
            <button class="btn btn-success btn-small edit-btn">Edit</button>
            <button class="btn btn-danger btn-small delete-btn">Delete</button>
        </div>
    `;

    return card;
}

//ევენტბის დამატება
function attachCardEvents(card, product) {
    //CAPTURING დაკლიკება კარტაზე
    card.addEventListener('click', () => {
        console.log(`Card CAPTURING phase: ${product.name}`);
    }, { capture: true });
    
    //bubbling დაკლიკება კარტაზე
    card.addEventListener('click', () => {
        console.log(`Card clicked: ${product.name}`);
    });    
    //როცა მარტო პროდუქტს ვაკლიკებთ
    card.querySelector('.product-title').addEventListener('click', (e) => {
        console.log(`Title clicked: ${product.name}`);
    });
    //წაშლის ღილაკზე დაჭერა
    card.querySelector('.delete-btn').addEventListener("click",(e) => {
        e.stopPropagation(); 
        console.log(`Delete button clicked: ${product.name}`);
        // პროდუქტის წაშლა მომხმარებლის დადასტურების შემდეგ
        if (confirm("Are you sure you want to delete this product?")) {
            products = products.filter(p => p.id !== product.id);
            render(); 
        }
    });
    //შეცვლაზე დაჭერა
    card.querySelector('.edit-btn').addEventListener ("click", (e) => {
        e.stopPropagation(); 
        console.log(`Edit button clicked: ${product.name}`);
        //მარაგის განახლება 
        const newStock = prompt("Enter new stock quantity:", product.stock);
        
        if (newStock !== null && newStock !== '') {
            product.updateStock = parseInt(newStock);
            render();
        }
    });
}

function render() {
    // მთავარი კონტეინერი, სადაც პროდუქტების კარტები დაემატება
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';//სუფთ კონტეინერი

    //პროდუქტების ფილტრაცია ძიების ტექსტისა და მიმდინარე ფილტრის მიხედვით
    const displayed = getFilteredProducts();

    if (currentSort === 'price-asc') {//დალაგება ზრდადობა კლებადობით
        displayed.sort((a, b) => a.price - b.price); 
    } else if (currentSort === 'price-desc') {
        displayed.sort((a, b) => b.price - a.price); 
    }

    if (displayed.length === 0) {//თუ პროდუქტების რაოდებნობა ნულია 
        container.innerHTML = '<p class="empty-message">No products found.</p>';
        updateStats();
        return;
    }

    for (const product of displayed) { //თუ გვაქვს პროდუქტები მაშინ დავამატოთ ქარდები პროდუქტების დივში
        const card = createProductCard(product);
        attachCardEvents(card, product);
        container.appendChild(card);
    }

    //გავანახლოთ სტატუსი
    updateStats();
    //bodyის ყველა შვილის დაბეჭდვა
    console.log(' ----------- Body child nodes after render -----------');
    for (let i = 0; i < document.body.childNodes.length; i++) {
        console.log(`Child ${i}: ${document.body.childNodes[i].nodeName}`);
    }
}

//ახალი პროდუქტის დამატება საბმითი
document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();//სტანდარტული ევენთის დაბლოკვა

    //ფორმის ველებიდან მონაცემების წამოღება
    const name = document.getElementById('productName').value;
    const price = document.getElementById('productPrice').value;
    const cat = document.getElementById('productCategory').value;
    const stock = document.getElementById('productStock').value;

    //ვალიდაცია თუ არავალიდური მონაცემი იქნა შეტანილი
    if (!validate(name, price)) {
        alert("Please enter valid data!");
        return;
    }
    
    //ფასდაკლების ველი
    const discount = Number(document.getElementById('productDiscount').value) || 0;

    //შევქმნატ პროდქტი
    let newProduct;
    //თუ გვაქვს დისქაუნნთი მაშინ 
    if (discount > 0 && discount <= 100) {
        newProduct = new DiscountedProduct(name, price, cat, stock, '', discount);
    } else {
        newProduct = new Product(name, price, cat, stock);
    }

    products.unshift(newProduct);//ახალი პროდქტიდს დამატება სიასი
    
    productCounter();// პროდუქტის ოდენობის განახლება
    e.target.reset();//გავასუფთაოთ ფორმა
    render();//გავნახლოთ დომი
});

//domის ჩატვირთვის შედეგ
document.addEventListener('DOMContentLoaded', () => {
    //ფილტრის ღილაკების დამუშავება
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {  
            document.querySelector('.filter-btn.active').classList.remove('active');
            this.classList.add('active');
            currentFilter = this.dataset.filter;//მიმდინარე ფილტრის განახლება
            render(); 
        });
    });
    //სორტიერბის ღილაკების დამუშავება
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelector('.sort-btn.active')?.classList.remove('active');
            this.classList.add('active');

            currentSort = this.dataset.sort;
            render(); 
        });
    });
    
    //ძიების ინფუთის დამუშავება
    document.getElementById('searchInput').addEventListener('input', render);

    //პროდუქტის მონაცებების გამოტანა და prototype მეთოდის გამოცდა
    fetchProducts().then(() => {
         //1 წამი დაველოდოთ პროდუქტების ჩატვირთვას
        setTimeout(() => {
            render(); // პროდუქტების ჩვენება HTML-ში
        }, 1000);

        // explicit prototype method-ის გამოცდა
        console.log(products[0]?.describe());//პროდუქტი აღწერის მეთოდი
        console.log(products[0].hasOwnProperty('describe'));//საკუთარი პროტოტიპია თუ არა
        console.log(Product.prototype.hasOwnProperty('describe')); //არსებობს თუ არა პროტოტიპში
        console.log(products[0].__proto__ === Product.prototype);//პროტოტიპის შედარება
    });
});


