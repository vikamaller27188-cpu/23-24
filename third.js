async function fetchWithRetry(url, retries = 3, delay = 800) {
    for (let i = 1; i <= retries; i++) {
        try {
            console.log(`Попытка ${i}/${retries}`);
            const res = await fetch(url);
            
            if (!res.ok) {
                // Только серверные ошибки (5xx) повторяем
                if (res.status >= 500 && i < retries) {
                    console.warn(`Сервер ${res.status}, ждем ${delay * i}мс`);
                    await new Promise(r => setTimeout(r, delay * i));
                    continue;  // повторяем попытку
                }
                throw new Error(res.status);  // остальные ошибки (4xx) не повторяем
            }
            
            const data = await res.json();
            console.log('Успех на попытке', i);
            return data;
        } catch (err) {
            // Последняя попытка — окончательная ошибка
            if (i === retries) {
                console.error('Все попытки провалились:', err.message);
                throw err;
            }
            console.warn(`Попытка ${i} ошибка:`, err.message, '→ retry');
            await new Promise(r => setTimeout(r, delay * i));  // задержка растёт
        }
    }
}

// delay=1500мс — сервер ждёт, но запрос успешен
fetchWithRetry('https://dummyjson.com/products?delay=1500&limit=3')
    .then(d => console.log('Получено продуктов:', d.products.length))
    .catch(e => console.error('Финал:', e));