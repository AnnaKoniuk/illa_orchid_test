// Очікуємо, поки HTML-сторінка повністю завантажиться
// Лише після цього починаємо виконувати JavaScript
document.addEventListener('DOMContentLoaded', () => {


    // Знаходимо HTML-елементи за їхніми ID
    // querySelector() шукає потрібний елемент на сторінці
    const searchInput = document.querySelector('#searchInput'); // Поле для введення назви квітки
    const searchButton = document.querySelector('#searchButton'); // Кнопка пошуку
    const flowersContainer = document.querySelector('#flowersContainer'); // Блок для карток квітів
    const message = document.querySelector('#message'); // Блок для повідомлень користувачу
    const flowerDetails = document.querySelector('#flowerDetails'); // Блок із детальною інформацією

    const clearButton = document.querySelector('#clearButton'); // Кнопка для очищення результатів

    // =====================================
    // 1. ПОШУК КВІТІВ В УКРАЇНСЬКІЙ ВІКІПЕДІЇ
    // =====================================


    // Створюємо асинхронну функцію для пошуку квітів
    // async дозволяє використовувати await для очікування відповіді від API
    async function searchFlowers() {


        // Отримуємо текст, який користувач ввів у поле пошуку
        // value повертає введений текст
        // trim() прибирає зайві пробіли на початку та в кінці
        const name = searchInput.value.trim();


        // Перевіряємо, чи користувач щось ввів
        if (name === "") {


            // Якщо поле порожнє, показуємо повідомлення
            message.textContent = "Введіть назву квітки";


            // return зупиняє виконання функції
            return;
        }


        // Очищаємо блок із попередніми результатами пошуку
        flowersContainer.innerHTML = "";


        // Показуємо повідомлення, поки шукаємо інформацію
        message.textContent = "Шукаємо квіти...";


        // try використовується для виконання коду,
        // у якому може виникнути помилка
        try {


            // Формуємо адресу запиту до API української Вікіпедії
            const url = `https://uk.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(name)}&gsrnamespace=0&gsrlimit=20&prop=extracts|pageimages|categories&exintro=1&explaintext=1&exchars=1000&piprop=thumbnail&pithumbsize=600&cllimit=30&format=json&origin=*`;


            // Надсилаємо запит до API за допомогою fetch()
            // await очікує, поки сервер надішле відповідь
            const response = await fetch(url);


            // Перетворюємо отриману відповідь у формат JSON
            const data = await response.json();


            // Перевіряємо, чи API повернуло результати пошуку
            if (!data.query) {


                // Якщо результатів немає, повідомляємо користувача
                message.textContent = "Квітів не знайдено";


                return;
            }


            // Отримуємо список знайдених статей
            // Object.values() перетворює об'єкт зі статтями на масив
            const pages = Object.values(data.query.pages);


            // Фільтруємо результати, щоб залишити тільки статті,
            // які можуть бути пов'язані з рослинами та квітами
            const flowers = pages.filter(function (flower) {


                // Перевіряємо, чи стаття має категорії
                // Якщо категорій немає, пропускаємо таку статтю
                if (!flower.categories) {
                    return false;
                }


                // Перевіряємо назви категорій кожної статті
                return flower.categories.some(function (category) {


                    // Отримуємо назву категорії та переводимо її в нижній регістр
                    const categoryName = category.title.toLowerCase();


                    // Перевіряємо, чи містить назва категорії
                    // одне з потрібних слів
                    return (
                        categoryName.includes("рослин") ||
                        categoryName.includes("квіт") ||
                        categoryName.includes("покритонасін") ||
                        categoryName.includes("ботан")
                    );
                });
            });


            // Перевіряємо, чи залишилися результати після фільтрації
            if (flowers.length === 0) {


                // Якщо відповідних статей немає, показуємо повідомлення
                message.textContent = "Квітів не знайдено. Спробуйте іншу назву.";


                return;
            }


            // Повідомляємо, що результати знайдено
            message.textContent = "Знайдені квіти:";


            // Перебираємо всі знайдені статті
            // Для кожної статті створюємо окрему картку
            flowers.forEach(function (flower) {
                createFlowerCard(flower);
            });


        } catch (error) {


            // Якщо під час запиту виникла помилка,
            // показуємо повідомлення користувачу
            message.textContent = "Помилка завантаження. Спробуйте ще раз.";
        }
    }






    // =====================================
    // 2. СТВОРЕННЯ КАРТКИ КВІТКИ
    // =====================================


    // Функція отримує інформацію про квітку
    // та створює для неї картку на сторінці
    function createFlowerCard(flower) {


        // Створюємо новий HTML-елемент div
        const card = document.createElement("div");


        // Додаємо картці клас flower-card
        // Завдяки цьому CSS зможе оформити картку
        card.className = "flower-card";


        // Перевіряємо, чи API повернуло фотографію квітки
        if (flower.thumbnail) {


            // Створюємо HTML-елемент img для фотографії
            const image = document.createElement("img");


            // Вказуємо адресу фотографії, отриману з API
            image.src = flower.thumbnail.source;


            // Вказуємо альтернативний текст для фотографії
            image.alt = flower.title;


            // Додаємо фотографію всередину картки
            card.appendChild(image);


        } else {


            // Якщо фотографії немає, створюємо текстовий елемент
            const noImage = document.createElement("p");


            // Вказуємо повідомлення замість фотографії
            noImage.textContent = "🌸 Фото поки немає";


            // Додаємо повідомлення до картки
            card.appendChild(noImage);
        }


        // Створюємо заголовок для назви квітки
        const title = document.createElement("h3");


        // Записуємо назву статті з Вікіпедії
        title.textContent = flower.title;


        // Додаємо назву до картки
        card.appendChild(title);


        // Створюємо кнопку для перегляду повної інформації
        const button = document.createElement("button");


        // Встановлюємо текст кнопки
        button.textContent = "Дізнатися більше";


        // Додаємо обробник події click
        // Коли користувач натискає кнопку, запускається функція showDetails()
        // У неї передаємо інформацію про конкретну квітку
        button.addEventListener("click", function () {
            showDetails(flower);
        });


        // Додаємо кнопку до картки
        card.appendChild(button);


        // Додаємо готову картку на HTML-сторінку
        flowersContainer.appendChild(card);
    }






    // =====================================
    // 3. ОТРИМАННЯ ПОВНОГО ОПИСУ КВІТКИ
    // =====================================


    // Створюємо асинхронну функцію для отримання опису квітки
    // title — назва статті, яку потрібно знайти у Вікіпедії
    async function getFlowerInfo(title) {


        // Формуємо адресу запиту до API Вікіпедії
        const url = `https://uk.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exchars=3000&titles=${encodeURIComponent(title)}&format=json&origin=*`;


        // Надсилаємо запит для отримання повного опису статті
        const response = await fetch(url);


        // Перетворюємо відповідь сервера у формат JSON
        const data = await response.json();


        // Отримуємо список сторінок із відповіді API
        const pages = Object.values(data.query.pages);


        // Повертаємо текст опису знайденої статті
        // Якщо опис відсутній, повертаємо порожній рядок
        return pages[0].extract || '';
    }






    // =====================================
    // 4. ПОШУК ФОТОГРАФІЇ
    // =====================================


    // Створюємо асинхронну функцію для пошуку фотографії
    // name — назва квітки, фотографію якої потрібно знайти
    async function getFlowerImage(name) {


        // Використовуємо try для обробки можливих помилок
        try {


            // Формуємо запит до Wikimedia Commons
            // Це окреме сховище зображень, пов'язане з Вікіпедією
            const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(name)}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=700&format=json&origin=*`;


            // Надсилаємо запит до Wikimedia Commons
            const response = await fetch(url);


            // Отримуємо відповідь у форматі JSON
            const data = await response.json();


            // Перевіряємо, чи API повернуло знайдені зображення
            if (data.query && data.query.pages) {


                // Перетворюємо список зображень на масив
                const pages = Object.values(data.query.pages);


                // Перевіряємо, чи є інформація про фотографію
                if (pages[0].imageinfo) {


                    // Повертаємо адресу зменшеної фотографії
                    // Якщо її немає, повертаємо порожній рядок
                    return pages[0].imageinfo[0].thumburl || '';
                }
            }


            // Якщо фотографію не знайдено, повертаємо порожній рядок
            return '';


        } catch (error) {


            // Виводимо інформацію про помилку в консоль браузера
            console.log('Помилка фотографії:', error);


            // Повертаємо порожній рядок, якщо виникла помилка
            return '';
        }
    }






    // =====================================
    // 5. ПОКАЗ ДЕТАЛЬНОЇ ІНФОРМАЦІЇ
    // =====================================


    // Створюємо асинхронну функцію для показу повної інформації
    // flower — об'єкт із даними про вибрану квітку
    async function showDetails(flower) {


        // Прибираємо клас hidden, щоб показати блок з інформацією
        flowerDetails.classList.remove('hidden');


        // Поки завантажуються дані, показуємо повідомлення
        flowerDetails.innerHTML = '<p>Завантажуємо інформацію... 🌸</p>';


        // Створюємо змінну для зберігання опису
        // Спочатку вона порожня
        let description = '';


        // Пробуємо отримати повний опис із Вікіпедії
        try {


            // Викликаємо функцію getFlowerInfo()
            // Передаємо їй назву вибраної квітки
            description = await getFlowerInfo(flower.title);


        } catch (error) {


            // Якщо опис не вдалося завантажити,
            // виводимо помилку в консоль браузера
            console.log('Не вдалося отримати опис:', error);
        }


        // Перевіряємо, чи є фотографія у результатах пошуку
        // Якщо є — використовуємо її адресу
        // Якщо немає — записуємо порожній рядок
        let imageUrl = flower.thumbnail
            ? flower.thumbnail.source
            : '';


        // Якщо у статті немає фотографії,
        // запускаємо окремий пошук у Wikimedia Commons
        if (!imageUrl) {
            imageUrl = await getFlowerImage(flower.title);
        }


        // Очищаємо блок детальної інформації
        // Видаляємо повідомлення про завантаження
        flowerDetails.innerHTML = '';


        // Створюємо заголовок для назви квітки
        const title = document.createElement('h2');


        // Додаємо емодзі та назву квітки
        title.textContent = '🌸 ' + flower.title;


        // Додаємо заголовок до блоку детальної інформації
        flowerDetails.appendChild(title);


        // Перевіряємо, чи вдалося знайти фотографію
        if (imageUrl) {


            // Створюємо HTML-елемент для фотографії
            const image = document.createElement('img');


            // Встановлюємо адресу фотографії
            image.src = imageUrl;


            // Встановлюємо альтернативний текст
            image.alt = flower.title;


            // Налаштовуємо ширину фотографії
            image.style.width = '100%';


            // Обмежуємо максимальну ширину фотографії
            image.style.maxWidth = '600px';


            // Заокруглюємо кути фотографії
            image.style.borderRadius = '15px';


            // Додаємо відступи навколо фотографії
            image.style.margin = '15px 0';


            // Додаємо фотографію до блоку
            flowerDetails.appendChild(image);


        } else {


            // Якщо фотографію не знайдено, створюємо текстове повідомлення
            const noImage = document.createElement('p');


            // Вказуємо текст повідомлення
            noImage.textContent = 'Фотографію цієї квітки не знайдено.';


            // Додаємо повідомлення на сторінку
            flowerDetails.appendChild(noImage);
        }


        // Створюємо заголовок для текстового опису
        const descriptionTitle = document.createElement('h3');


        // Записуємо текст заголовка
        descriptionTitle.textContent = '📖 Про цю квітку';


        // Додаємо заголовок до блоку
        flowerDetails.appendChild(descriptionTitle);


        // Створюємо абзац для повного опису
        const descriptionText = document.createElement('p');


        // Додаємо отриманий опис із Вікіпедії
        // Якщо опис порожній, показуємо повідомлення про його відсутність
        descriptionText.textContent = description ||
            'На жаль, опис цієї квітки не знайдено.';


        // Додаємо текст опису на сторінку
        flowerDetails.appendChild(descriptionText);


        // Автоматично прокручуємо сторінку до блоку з інформацією
        // behavior: 'smooth' робить прокручування плавним
        flowerDetails.scrollIntoView({
            behavior: 'smooth'
        });
    }






    // =====================================
    // 6. КНОПКА ПОШУКУ
    // =====================================


    // Додаємо обробник події click до кнопки пошуку
    // Коли користувач натискає кнопку, запускається функція searchFlowers()
    searchButton.addEventListener('click', searchFlowers);






    // =====================================
    // 7. ПОШУК КЛАВІШЕЮ ENTER
    // =====================================


    // Додаємо обробник події keydown до поля введення
    // Він відстежує натискання клавіш на клавіатурі
    searchInput.addEventListener('keydown', (event) => {


        // Перевіряємо, чи натиснув користувач клавішу Enter
        if (event.key === 'Enter') {


            // Якщо так, запускаємо пошук квітів
            searchFlowers();
        }


    });
clearButton.addEventListener('click', function () {
searchInput.value = '';

flowersContainer.innerHTML = '';
message.textContent = '';
flowerDetails.classList.add('hidden');


});
});



