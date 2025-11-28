document.addEventListener("DOMContentLoaded", function () {
    const popup = document.querySelector('.pop_up_main');
    const closeBtn = document.querySelector('.pop_up_close_button');

    const STORAGE_KEY = 'bf_popup_closed_time';
    const TWO_HOURS_IN_MS = 2 * 60 * 60 * 1000;

    const checkAndShowPopup = () => {
        const lastClosedTime = localStorage.getItem(STORAGE_KEY);
        const now = Date.now();

        if (!lastClosedTime) {
            popup.style.display = 'flex';
            return;
        }

        if (now - parseInt(lastClosedTime) > TWO_HOURS_IN_MS) {
            popup.style.display = 'flex';
        }
    };

    closeBtn.addEventListener('click', () => {
        popup.style.display = 'none';

        localStorage.setItem(STORAGE_KEY, Date.now().toString());
    });

    checkAndShowPopup();
});