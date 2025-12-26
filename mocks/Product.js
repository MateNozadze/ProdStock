export class Product {
    constructor(name, price, category, stock) {
        this.name = name;
        this.price = price;
        this.stock = stock;
    }

    calculateValue() {
        return this.price * this.stock;
    }
}