const menu = [
    { id: 'burger', name: 'Deluxe Burger', price: 8.50, emoji: '🍔' },
    { id: 'fries', name: 'Large Fries', price: 3.25, emoji: '🍟' },
    { id: 'shake', name: 'Vanilla Shake', price: 4.50, emoji: '🥤' },
    { id: 'nuggets', name: 'Chicken Nuggets', price: 5.75, emoji: '🍗' },
    { id: 'cola', name: 'Classic Cola', price: 2.50, emoji: '🥤' },
    { id: 'icecream', name: 'Soft Serve', price: 1.50, emoji: '🍦' }
];

let cart = [];
const chatWindow = document.getElementById('chat-window');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const orderSummary = document.getElementById('order-summary');
const cartList = document.getElementById('cart-list');
const totalPriceEl = document.getElementById('total-price');
const payBtn = document.getElementById('pay-btn');
const micBtn = document.getElementById('mic-btn');

// Speech Recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => {
        isListening = true;
        micBtn.classList.add('listening');
        addMessage("Listening... 🎤", "bot");
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        addMessage(transcript, "user");
        processInput(transcript);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        stopListening();
    };

    recognition.onend = () => {
        stopListening();
    };
}

function startListening() {
    if (recognition && !isListening) {
        recognition.start();
    }
}

function stopListening() {
    isListening = false;
    micBtn.classList.remove('listening');
}

// Text to Speech
function speak(text) {
    // Strip HTML tags for speech
    const cleanText = text.replace(/<[^>]*>?/gm, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    window.speechSynthesis.speak(utterance);
}

function addMessage(text, sender = 'bot') {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;

    const avatar = sender === 'bot' ? '🤖' : '👤';

    msgDiv.innerHTML = `
        <div class="avatar">${avatar}</div>
        <div class="content">
            <p>${text}</p>
        </div>
    `;

    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    if (sender === 'bot') {
        speak(text);
    }
}

function showMenu() {
    let menuHtml = '<div class="menu-grid">';
    menu.forEach(item => {
        menuHtml += `
            <div class="menu-card">
                <span class="emoji">${item.emoji}</span>
                <span class="name">${item.name}</span>
                <span class="price">$${item.price.toFixed(2)}</span>
            </div>
        `;
    });
    menuHtml += '</div>';

    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="content">
            <p>Here is our menu:</p>
            ${menuHtml}
            <div class="menu-hint">Just type the item name to add it to your order!</div>
        </div>
    `;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function updateCart() {
    cartList.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        orderSummary.classList.add('hidden');
        return;
    }

    orderSummary.classList.remove('hidden');

    // Group items by ID
    const grouped = cart.reduce((acc, item) => {
        if (!acc[item.id]) acc[item.id] = { ...item, qty: 0 };
        acc[item.id].qty++;
        return acc;
    }, {});

    Object.values(grouped).forEach(item => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
            <span>${item.name} <small>x${item.qty}</small></span>
            <span>$${(item.price * item.qty).toFixed(2)}</span>
        `;
        cartList.appendChild(li);
        total += item.price * item.qty;
    });

    totalPriceEl.textContent = `$${total.toFixed(2)}`;
}

function handleCheckout() {
    if (cart.length === 0) {
        addMessage("Your cart is empty! Would you like to see the menu?");
    } else {
        const total = cart.reduce((sum, item) => sum + item.price, 0);

        // Create itemized summary
        const grouped = cart.reduce((acc, item) => {
            if (!acc[item.name]) acc[item.name] = 0;
            acc[item.name]++;
            return acc;
        }, {});

        let summaryText = "Excellent choice! Here is your final order:<br>";
        summaryText += "<ul style='list-style: none; padding: 0; margin: 8px 0;'>";
        for (const [name, qty] of Object.entries(grouped)) {
            summaryText += `<li>• ${name} x${qty}</li>`;
        }
        summaryText += "</ul>";
        summaryText += `<strong>Total: $${total.toFixed(2)}</strong>. Please pull forward! 🚗💨`;

        addMessage(summaryText);
        cart = [];
        updateCart();
    }
}

function processInput(input) {
    const cleanInput = input.toLowerCase().trim();

    if (cleanInput === 'show menu' || cleanInput === 'menu') {
        showMenu();
        return;
    }

    if (cleanInput === 'checkout' || cleanInput === 'done') {
        handleCheckout();
        return;
    }

    // Try to match menu items and quantities
    let quantity = 1;
    const qtyMatch = cleanInput.match(/(\d+)/);
    if (qtyMatch) {
        quantity = parseInt(qtyMatch[0]);
    }

    const foundItem = menu.find(item => {
        const itemName = item.name.toLowerCase();
        const itemId = item.id.toLowerCase();
        // Support pluralization (basic 's' check)
        return cleanInput.includes(itemName) ||
            cleanInput.includes(itemName + 's') ||
            cleanInput.includes(itemId) ||
            cleanInput.includes(itemId + 's');
    });

    if (foundItem) {
        for (let i = 0; i < quantity; i++) {
            cart.push(foundItem);
        }
        const itemText = quantity > 1 ? `${foundItem.name}s` : foundItem.name;
        addMessage(`Added <strong>${quantity} ${itemText}</strong> to your order! Anything else?`);
        updateCart();
    } else {
        addMessage("I'm sorry, I didn't catch that. You can say 'Show menu' or type an item name like '2 Burgers'.");
    }
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value;
    if (!text) return;

    addMessage(text, 'user');
    userInput.value = '';

    // Simulate bot thinking
    setTimeout(() => {
        processInput(text);
    }, 500);
});

payBtn.addEventListener('click', () => {
    handleCheckout();
});

micBtn.addEventListener('click', () => {
    if (!SpeechRecognition) {
        addMessage("I'm sorry, voice recognition is not supported in this browser.", "bot");
        return;
    }
    if (isListening) {
        recognition.stop();
    } else {
        startListening();
    }
});

// Show menu at the start
showMenu();
