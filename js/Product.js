export class Product {
    constructor(name, price, category, stock, desc = '') {
        this.id = Date.now() + Math.random(); //idის დაგენერირება რენდომად
        this.name = name;
        this.price = Number(price); 
        this.category = category;
        this.stock = parseInt(stock);
        this.description = desc;
        this.createdAt = new Date();//დამატების დრო
    }

    get isInStock() { return this.stock > 0; }//მარაგში არის თუ არა
    set updateStock(val) { this.stock = Math.max(0, parseInt(val)); }//შევცვალოთ მარაგსი რაოდენობა

    calculateValue() { return this.price * this.stock; }// ფასის გამოთვლა
}

export class DiscountedProduct extends Product {//ფასდაკლება შვილი კლასი
    constructor(name, price, cat, stock, desc, discount) {
        super(name, price, cat, stock, desc);
        this.discount = discount;//დამატებით გვაქვს ფასდაკლება
    }
    calculateValue() {
        return (this.price * (1 - this.discount / 100)) * this.stock;//ფასდაკლებიდან ახალი ფასის მიღება 
    }
}

//პროტოტიპის გამოყენება აღწერის დაბრუნება
Product.prototype.describe = function() {
    return `${this.name} (${this.category}) - $${this.price}, Stock: ${this.stock}`;
};

