export const productCounter = (() => {//პროდუქტი რაოდენობა
    let count = 0;
    return () => ++count;
})();

export const getStockColor = (stock) =>  //მარაგში არსებული რაოდენობის მიხედვით ფერების შერჩევა
    stock === 0 ? '#dc3545' : stock < 5 ? '#ffc107' : '#28a745';

export function validate(name, price) { //შეზრუდვები სახელზე და ფასზე
    if (typeof name !== 'string' || name.length < 2) return false;
    if (isNaN(price) || price <= 0) return false;
    return true;
}