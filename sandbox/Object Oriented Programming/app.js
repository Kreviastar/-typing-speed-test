console.log("Hello Jordan!");
console.log("Hi champs!");
function UpperFn(x){
    var z = 25;
    //closures is formed suring function instantiation not during invocation
    function innerFn(y){
        console.log(x + y + z)
    }
    innerFn(3)
}

UpperFn(2);

function showName(firstName, lastName){
    var nameIntro = "Daniel";
    //this inner function has access to the outer functions variable, including the parameter!
    function makeFullName(){
        return nameIntro + firstName+ " " + lastName
    } 
    makeFullName('olanrewaju', 'oladele')
}
console.log(showName('tomi'))