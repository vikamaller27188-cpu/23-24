let controller = null;

async function searchProducts(query) {
    // Отмена предыдущего запроса (AbortController)
    if (controller) controller.abort();
    controller = new AbortController();

    try {
        console.log(`Поиск: "${query}"`);
        const res = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}&limit=5`, {
            signal: controller.signal  // сигнал для отмены
        });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        console.log(`Результат ${query}:`, data.products.map(p => p.title));
    } catch (err) {
        // AbortError — это наша отмена, не ошибка
        if (err.name !== 'AbortError') console.error(`Ошибка "${query}":`, err.message);
    }
}

// Debounce: откладывает выполнение, сбрасывая предыдущий таймер
function debounce(fn, ms = 600) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), ms);
    };
}

const debounced = debounce(searchProducts, 700);

// Имитация быстрого ввода: выполнится только последний запрос
debounced("phone");
setTimeout(() => debounced("smart"), 200);
setTimeout(() => debounced("laptop"), 400);
setTimeout(() => debounced("headphones"), 1200);