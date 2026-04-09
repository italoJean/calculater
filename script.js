let displayValue = '0';
let hasError = false;

function updateDisplay() {
    const display = document.getElementById('display');

    if (hasError) {
        display.classList.add('error');
    } else {
        display.classList.remove('error');
        // Ajustar tamaño según longitud
        if (displayValue.length > 12) {
            display.style.fontSize = '1.8rem';
        } else if (displayValue.length > 8) {
            display.style.fontSize = '2.2rem';
        } else {
            display.style.fontSize = '3rem';
        }
    }

    display.textContent = displayValue;
}

function appendNumber(number) {
    if (hasError) return; // Bloquear entrada mientras hay error

    if (displayValue === '0') {
        displayValue = number;
    } else {
        displayValue += number;
    }
    updateDisplay();
}

function appendOperator(operator) {
    if (hasError) return; // Bloquear entrada mientras hay error

    const lastChar = displayValue.slice(-1);
    if (['+', '-', '*', '/'].includes(lastChar)) {
        displayValue = displayValue.slice(0, -1) + operator;
    } else {
        displayValue += operator;
    }
    updateDisplay();
}

function clearDisplay() {
    displayValue = '0';
    hasError = false;
    updateDisplay();
}

function calculate() {
    if (hasError) return;

    try {
        if (['+', '-', '*', '/'].includes(displayValue.slice(-1))) {
            return;
        }

        // Detectar división entre cero antes de evaluar
        if (/\/\s*0(?!\d|\.)/.test(displayValue)) {
            displayValue = 'Error: No se puede dividir entre 0';
            hasError = true;
            updateDisplay();
            return;
        }

        let expression = displayValue;
        let result = new Function('return ' + displayValue)();
        let formattedResult = '';

        if (!isFinite(result)) {
            displayValue = 'Error: No se puede dividir entre 0';
            hasError = true;
            return; // No guardamos error en el historial
        } else {
            formattedResult = String(Math.round(result * 100000000) / 100000000);
            displayValue = formattedResult;
        }
        
        // Agregar al historial
        addHistory(expression, formattedResult);

    } catch (e) {
        displayValue = 'Error';
        hasError = true;
    }
    updateDisplay();
}

async function fetchHistory() {
    try {
        const response = await fetch('/api/history');
        const data = await response.json();
        renderHistory(data);
    } catch (error) {
        console.error('Error al obtener historial:', error);
    }
}

async function addHistory(expression, result) {
    try {
        await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expression, result })
        });
        fetchHistory(); // Actualizamos la lista tras agregar
    } catch (error) {
        console.error('Error al guardar historial:', error);
    }
}

async function clearHistory() {
    try {
        await fetch('/api/history', { method: 'DELETE' });
        fetchHistory(); // Actualizamos la lista tras borrar
    } catch (error) {
        console.error('Error al limpiar historial:', error);
    }
}

function renderHistory(data) {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    if (!data || data.length === 0) {
        historyList.innerHTML = '<li style="text-align: center; opacity: 0.5;">No hay operaciones recientes</li>';
        return;
    }

    data.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `${item.expression} = <span class="result">${item.result}</span>`;
        historyList.appendChild(li);
    });
}

// Cargar y pintar inicial del historial desde la base de datos
fetchHistory();
