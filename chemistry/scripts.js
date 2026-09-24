document.addEventListener('DOMContentLoaded', function () {
    const bookTabs = document.querySelector('.book-tabs');
    const chapterList = document.querySelector('.chapters');
    const iframeContainer = document.querySelector('.iframe-container');
    const pageTitle = document.querySelector('.page-title');

    Promise.all([
        import('./books/organic.js'),
        import('./books/physical.js')
    ]).then(([organicModule, physicalModule]) => {
        const books = [organicModule.default, physicalModule.default];
        let currentBookIndex = 0;
        let currentChapterIndex = null;

        function renderChapters(bookIndex) {
            const book = books[bookIndex];
            chapterList.innerHTML = '';
            pageTitle.textContent = book.title;
            currentChapterIndex = null;

            book.chapters.forEach((chapter, index) => {
                const chapterTitleElement = document.createElement('div');
                chapterTitleElement.classList.add('chapter-title');
                chapterTitleElement.textContent = chapter.title;
                chapterTitleElement.addEventListener('click', () => {
                    if (currentChapterIndex !== null) {
                        chapterList.children[currentChapterIndex].classList.remove('active');
                    }
                    currentChapterIndex = index;
                    chapterTitleElement.classList.add('active');
                    iframeContainer.innerHTML = `<iframe src="${chapter.url}"></iframe>`;
                });
                chapterList.appendChild(chapterTitleElement);

                if (index === 0) {
                    chapterTitleElement.classList.add('active');
                    currentChapterIndex = 0;
                    iframeContainer.innerHTML = `<iframe src="${chapter.url}"></iframe>`;
                }
            });
        }

        function renderBookTabs() {
            books.forEach((book, index) => {
                const tab = document.createElement('div');
                tab.classList.add('book-tab');
                tab.textContent = book.title;
                if (index === currentBookIndex) {
                    tab.classList.add('active');
                }
                tab.addEventListener('click', () => {
                    if (index === currentBookIndex) {
                        return;
                    }
                    currentBookIndex = index;
                    Array.from(bookTabs.children).forEach(function (otherTab) {
                        otherTab.classList.remove('active');
                    });
                    tab.classList.add('active');
                    renderChapters(currentBookIndex);
                });
                bookTabs.appendChild(tab);
            });
        }

        renderBookTabs();
        renderChapters(currentBookIndex);
    });
});
