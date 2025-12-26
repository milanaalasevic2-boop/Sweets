// Основной файл с jQuery
$(document).ready(function() {
    console.log('Сайт кондитерской готов!');
    
    // Ваш endpoint Getform.io
    const GETFORM_ENDPOINT = 'https://getform.io/f/azyqnymb';
    
    // Счетчик отзывов
    let reviewsCount = localStorage.getItem('reviewsCount') || 0;
    $('#reviewCounter').text(reviewsCount);
    
    // Загружаем сохраненные отзывы
    loadSavedReviews();
    
    // МЕНЮ
    $('#menuToggle').click(function() {
        $('.menu-items').toggleClass('active');
    });
    
    // Закрытие меню при клике на ссылку
    $('.menu-items a').click(function() {
        $('.menu-items').removeClass('active');
    });
    
    // ФОРМА ЗАКАЗА 
    $('#submitOrder').click(function() {
        const name = $('#orderName').val().trim();
        const phone = $('#orderPhone').val().trim();
        const details = $('#orderDetails').val().trim();
        
        if (!name || !phone || !details) {
            showModal('Заполните все поля!');
            return;
        }
        
        // Имитация отправки
        $(this).html('<i class="fas fa-spinner fa-spin"></i> Отправка...');
        $(this).prop('disabled', true);
        
        setTimeout(() => {
            showModal('Заявка отправлена! Я свяжусь с вами в течение часа.');
            $('#orderName, #orderPhone, #orderDetails').val('');
            $(this).html('<i class="fas fa-paper-plane"></i> Отправить заявку');
            $(this).prop('disabled', false);
        }, 1500);
    });
    
    //ФОРМА ОТЗЫВОВ GETFORM.IO 
    $('#feedbackForm').submit(async function(e) {
        e.preventDefault();
        
        const form = $(this);
        const submitBtn = form.find('button[type="submit"]');
        const originalText = submitBtn.html();
        
        // Проверяем заполнение
        const name = form.find('input[name="name"]').val().trim();
        const email = form.find('input[name="email"]').val().trim();
        const message = form.find('textarea[name="message"]').val().trim();
        
        if (!name || !email || !message) {
            showModal('Заполните все обязательные поля!');
            return;
        }
        
        // Показываем загрузку
        submitBtn.html('<i class="fas fa-spinner fa-spin"></i> Отправка...');
        submitBtn.prop('disabled', true);
        
        try {
            // Собираем данные формы
            const formData = new FormData(this);
            
            // Отправляем на Getform.io
            const response = await fetch(GETFORM_ENDPOINT, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                // Успех!
                showModal('Спасибо! Ваш отзыв успешно отправлен через Getform.io!');
                
                // Увеличиваем счетчик
                reviewsCount++;
                $('#reviewCounter').text(reviewsCount);
                localStorage.setItem('reviewsCount', reviewsCount);
                
                // Сохраняем отзыв локально
                const rating = form.find('select[name="rating"]').val() || 'не указана';
                saveReview(name, rating, message);
                
                // Очищаем форму
                form.trigger('reset');
                
            } else {
                throw new Error('Ошибка отправки');
            }
            
        } catch (error) {
            console.error('Ошибка:', error);
            showModal('Ошибка отправки. Проверьте подключение к интернету.');
            
            // Демо-режим: сохраняем локально
            const rating = form.find('select[name="rating"]').val() || 'не указана';
            saveReview(name, rating, message);
            reviewsCount++;
            $('#reviewCounter').text(reviewsCount);
            localStorage.setItem('reviewsCount', reviewsCount);
            form.trigger('reset');
            
        } finally {
            submitBtn.html(originalText);
            submitBtn.prop('disabled', false);
        }
    });
    
    //JQUERY ДЕМО ФУНКЦИИ 
    
    // 1. Скрыть/показать галерею
    let galleryVisible = true;
    $('#fadeGalleryBtn').click(function() {
        if (galleryVisible) {
            $('.gallery-mini').fadeOut(500);
            $(this).html('<i class="fas fa-eye"></i> Показать галерею');
            galleryVisible = false;
        } else {
            $('.gallery-mini').fadeIn(500);
            $(this).html('<i class="fas fa-eye-slash"></i> Скрыть галерею');
            galleryVisible = true;
        }
    });
    
    // 2. Смена темы
    let darkTheme = false;
    $('#changeThemeBtn').click(function() {
        darkTheme = !darkTheme;
        
        if (darkTheme) {
            $('body').addClass('dark-theme');
            $(this).html('<i class="fas fa-sun"></i> Светлая тема');
            showModal('Включена темная тема!');
        } else {
            $('body').removeClass('dark-theme');
            $(this).html('<i class="fas fa-moon"></i> Темная тема');
            showModal('Включена светлая тема!');
        }
    });
    
    // 3. Добавить тестовый отзыв
    $('#addTestReviewBtn').click(function() {
        const testReviews = [
            {name: "Анна", rating: "5", message: "Отличный торт! Очень вкусно и красиво."},
            {name: "Дмитрий", rating: "4", message: "Хороший торт, все понравилось."},
            {name: "Ольга", rating: "5", message: "Лучший торт на моем празднике!"},
            {name: "Иван", rating: "3", message: "Нормально, но можно лучше."},
            {name: "Мария", rating: "5", message: "Супер! Заказываю уже третий раз."}
        ];
        
        const randomReview = testReviews[Math.floor(Math.random() * testReviews.length)];
        saveReview(randomReview.name, randomReview.rating, randomReview.message);
        
        reviewsCount++;
        $('#reviewCounter').text(reviewsCount);
        localStorage.setItem('reviewsCount', reviewsCount);
        
        showModal('Тестовый отзыв добавлен!');
    });
    
    // 4. Сброс счетчика
    $('#resetCounterBtn').click(function() {
        if (confirm('Сбросить счетчик отзывов?')) {
            reviewsCount = 0;
            $('#reviewCounter').text(reviewsCount);
            localStorage.setItem('reviewsCount', reviewsCount);
            $('#reviewsList').empty();
            localStorage.removeItem('savedReviews');
            showModal('Счетчик сброшен!');
        }
    });
    
    // ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
    
    // Сохранение отзыва
    function saveReview(name, rating, message) {
        const review = {
            name: name,
            rating: rating,
            message: message,
            date: new Date().toLocaleDateString('ru-RU')
        };
        
        // Добавляем в список
        addReviewToList(review);
        
        // Сохраняем в localStorage
        let savedReviews = JSON.parse(localStorage.getItem('savedReviews')) || [];
        savedReviews.unshift(review);
        
        // Ограничиваем 10 отзывами
        if (savedReviews.length > 10) {
            savedReviews = savedReviews.slice(0, 10);
        }
        
        localStorage.setItem('savedReviews', JSON.stringify(savedReviews));
    }
    
    // Добавление отзыва в список
    function addReviewToList(review) {
        const ratingStars = review.rating === 'не указана' ? '' : '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        
        const li = $(`
            <li>
                <div>
                    <strong>${review.name}</strong> 
                    ${ratingStars ? `(${ratingStars})` : ''}<br>
                    <small>${review.message}</small>
                </div>
                <button class="delete-review">&times;</button>
            </li>
        `);
        
        // Обработчик удаления
        li.find('.delete-review').click(function() {
            if (confirm('Удалить этот отзыв?')) {
                $(this).parent().fadeOut(300, function() {
                    $(this).remove();
                    // Удаляем из localStorage
                    removeReviewFromStorage(review);
                });
            }
        });
        
        $('#reviewsList').prepend(li);
        
        // Ограничиваем показ 5 отзывами
        if ($('#reviewsList li').length > 5) {
            $('#reviewsList li:last').remove();
        }
    }
    
    // Загрузка сохраненных отзывов
    function loadSavedReviews() {
        const savedReviews = JSON.parse(localStorage.getItem('savedReviews')) || [];
        savedReviews.forEach(review => {
            addReviewToList(review);
        });
    }
    
    // Удаление отзыва из localStorage
    function removeReviewFromStorage(reviewToRemove) {
        let savedReviews = JSON.parse(localStorage.getItem('savedReviews')) || [];
        savedReviews = savedReviews.filter(review => 
            review.name !== reviewToRemove.name || 
            review.message !== reviewToRemove.message
        );
        localStorage.setItem('savedReviews', JSON.stringify(savedReviews));
    }
    
    // Показ модального окна
    function showModal(message) {
        $('#modalMessage').text(message);
        $('#simpleModal').fadeIn(300);
    }
    
    // Закрытие модального окна
    $('.close').click(function() {
        $('#simpleModal').fadeOut(300);
    });
    
    $(window).click(function(event) {
        if ($(event.target).is('#simpleModal')) {
            $('#simpleModal').fadeOut(300);
        }
    });
    
    // ПЛАВНАЯ ПРОКРУТКА 
    $('a[href^="#"]').click(function(e) {
        e.preventDefault();
        
        const target = $(this.hash);
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 80
            }, 600);
        }
    });
    
    console.log('Все готово! Форма настроена на ваш Getform.io endpoint');
});