import { jest } from '@jest/globals'; 
import { Product, DiscountedProduct } from '../js/Product.js'; 
import { getStockColor } from '../js/utils.js'; 

describe('Product Class', () => {
    let product;
    
    //თითოეული ტესტის წინ ახალი Product ობიექტის შექმნა
    beforeEach(() => {
        product = new Product('Laptop', 1000, 'Electronics', 5, 'High-end gaming laptop');
    });

    //ვამოწმებთ შეიქმნათუ არა პროდუქტი, ზუსტადისე როგორც უნდა შექმნილიყო
    test('Object with correct properties must be created', () => {
        expect(product.name).toBe('Laptop');
        expect(product.price).toBe(1000);
        expect(product.category).toBe('Electronics');
        expect(product.id).toBeDefined();
    });

    //ვამოწმებთ მუშაოვს თუ არა მარაგში არსებობა
    test('isInStock getter must return a valid value', () => {
        expect(product.isInStock).toBe(true);
        product.stock = 0;
        expect(product.isInStock).toBe(false);
    });

    //ვამოქმებთ დაუშვებს თუ არა უარყოფითი რაოდენობის შექმნას
    test('updateStock must not allow negative numbers', () => {
        product.updateStock = -10;
        expect(product.stock).toBe(0);
    });

    // Mock-ის მაგალითი
    test('mocking calculateValue ', () => {
        const product = new Product('Phone', 500, 'Tech', 2);

        // მეთოდის სპაისონირება (mock)
        const spy = jest.spyOn(product, 'calculateValue');
        
        // დაბრუნდეს ხელოვნურად გაწერილი მნიშვნელობა
        spy.mockReturnValue(9999);

        const result = product.calculateValue();

        expect(result).toBe(9999);//ვამოწმებთ mock-ის შედეგს

        expect(spy).toHaveBeenCalled();// მეთოდი უნდა გამოიძახოს

        spy.mockRestore(); //მეთოდის პირვანდელი ფუნქცია აღდგეს
    });
});

//DiscountedProduct კლასის ტესტები
describe('DiscountedProduct Class', () => {
    test('calculateValue calculates the discount correctly', () => {
        const discProduct = new DiscountedProduct('Phone', 1000, 'Tech', 2, 'Desc', 20);
        expect(discProduct.calculateValue()).toBe(1600);//ფასდაკლების გათვალისწინება
    });
});
//ფერების შემოწმება მარაგში არსებული პროდუქტის მიხედვით
describe('Utils Functions', () => {
    test('getStockColor returns the correct color', () => {
        expect(getStockColor(0)).toBe('#dc3545'); // წითელი მარაგში არაა
        expect(getStockColor(4)).toBe('#ffc107'); //მცირე ოდენობაა მარაგში
        expect(getStockColor(10)).toBe('#28a745'); //საკმაოდ ბევრია მარაგში
    });
});