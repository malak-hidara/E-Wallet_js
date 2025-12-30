import { findUser } from "../Model/Data.js";
const paymentForm = document.getElementById("paymentForm");
const amountInput = document.getElementById("amount");
const beneficiaryInput = document.getElementById("beneficiary");
const payBtn = document.getElementById("payBtn");
const RtrBtn = document.getElementById("RtrBtn");
const errorMessage = document.getElementById("errorMessage");

let user = JSON.parse(sessionStorage.getItem("user"));

function checkUser(user) {
    return new Promise((resolve, reject) => {
        if (user) resolve(user);
        else reject("Vous devez vous connecter d'abord");
    });
}

function checkSolde(user, amount) {
    return new Promise((resolve, reject) => {
        if (amount > 0 && amount <= user.balance) resolve();
        else reject("Solde insuffisant ou montant invalide");
    });
}

function majSolde(user, amount) {
    return new Promise((resolve) => {
        user.balance -= amount;
        resolve(user);
    });
}

function addTransaction(user, beneficiary, amount) {
    return new Promise((resolve) => {
        user.transactions.push({
            type: "-",
            title: "Paiement à " + beneficiary,
            date: new Date().toLocaleDateString("fr-FR"),
            amount: amount,
            status: "succeeded"
        });
        resolve(user);
    });
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add("show");

    setTimeout(() => {
        errorMessage.classList.remove("show");
    }, 4000);
}

checkUser(user).catch(() => {
    window.location.href = "/src/View/login.html";
});

paymentForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const amount = parseFloat(amountInput.value);
    const beneficiary = beneficiaryInput.value.trim();

    if (!beneficiary) {
        showError("Veuillez entrer le nom du bénéficiaire");
        return;
    }

    payBtn.disabled = true;
    payBtn.textContent = "Traitement...";

    checkUser(user)
        .then(() => checkSolde(user, amount))
        .then(() => majSolde(user, amount))
        .then(user => addTransaction(user, beneficiary, amount))
        .then(user => sessionStorage.setItem("user", JSON.stringify(user)))
        .then(() => {
            payBtn.textContent = "✓ Paiement réussi";
            setTimeout(() => {
                window.location.href = "/src/View/dashboard.html";
            }, 1500);
        })
        .catch(error => {
            showError(error);
            payBtn.disabled = false;
            payBtn.textContent = "Payer";
        });
});

RtrBtn.addEventListener("click", () => {
    window.location.href = "/src/View/dashboard.html";
});