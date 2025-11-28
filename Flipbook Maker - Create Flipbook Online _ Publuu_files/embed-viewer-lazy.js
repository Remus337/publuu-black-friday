// publuu.com viewer script used to display embed catalogs in popup
const initPubluuViewer = () => {
  const ACTION = {
    OPEN: 'OPEN', 
    CLOSE: 'CLOSE' 
  };
  const ACTIVE_CLASSNAME = 'show';
  const CLOSE_WITH_ANIMATION = false;
  const VIEWER_POPUP_ID = 'publuu-viewer-popup';
  const BUTTONS_SELECTOR = 'show-publuu-viewer';
  const DEFAULT_LOADER_OPTIONS = {
    background: '#fff',
    color: '#fff',
    title: ''
  };
  const elements = {};

  const closePopup = () => {
    setPopupTransition(ACTION.CLOSE);

    elements.popup.style.visibility = 'hidden';
    elements.popup.style.opacity = '0';
    elements.popup.classList.remove(ACTIVE_CLASSNAME);

    setTimeout(() => elements.iframe.src = '', 500);
  };

  const isMobile = () => {
    return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth < 1024);
  };

  const shouldLogAction = () => {
    const pathname = window.location.pathname;
    const pathnameToLog = [
      '/flipbook-maker/',
      '/pl/flipbook-maker/',
      '/et/flipbook-maker/',
      '/de/flipbook-erstellen/',
      '/es/flipbook-generador/',
      '/fr/flipbook-createur-en-ligne/'
    ];
    
    return pathnameToLog.includes(pathname);
  };

  const sendActionLog = async (url) => {
    const pathname = window.location.pathname;
    const matches = url.match(/\/(\d+)\/(\d+)\//);
    const [ _, publisherId, issueId ] = matches;
    const data = {
      code: "EMBED_VIEWER_ACTION_LOG",
      data: {
        pathname,
        publisherId,
        issueId
      }
    };

    try {
      await fetch('https://api1.publuu.com/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.log(`An error has occurred while sending log. Error: ${err}`);
    }
  };

  const setPopupTransition = (action) => {
    const popupTransition = 'all 500ms ease-in-out';

    switch (action) {
      case ACTION.OPEN:
        elements.popup.style.transition = popupTransition;
        break;
      case ACTION.CLOSE:
        elements.popup.style.transition = isMobile() && !CLOSE_WITH_ANIMATION ? 'none' : popupTransition;
        break;
      default:
        break;
    }
  };

  const createViewerPopup = () => {
    let popup = document.getElementById(VIEWER_POPUP_ID);

    if (popup) return popup;

    popup = document.createElement('div');
    popup.className = 'publuu-popup'
    popup.id = VIEWER_POPUP_ID;
    
    const popupInner = document.createElement('div');
    popupInner.className = 'publuu-popup__inner'
    popup.appendChild(popupInner);

    const closeBtn = document.createElement('a');
    closeBtn.href = '#close';
    closeBtn.innerHTML = '<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="8px" height="8px" viewBox="2.873 1.374 18.254 18.254" enable-background="new 2.873 1.374 18.254 18.254"xml:space="preserve"><path fill="#000" d="M20.436,15.752L15.182,10.5l5.252-5.252c0.903-0.903,0.928-2.358,0.053-3.233s-2.33-0.852-3.233,0.051L12,7.318L6.748,2.066C5.845,1.163,4.39,1.14,3.515,2.015s-0.852,2.33,0.051,3.233L8.817,10.5l-5.252,5.252c-0.902,0.902-0.926,2.357-0.051,3.232s2.33,0.853,3.233-0.051L12,13.682l5.252,5.254c0.902,0.901,2.357,0.926,3.232,0.051S21.337,16.654,20.436,15.752z"/></svg>';
    popupInner.appendChild(closeBtn);

    closeBtn.addEventListener('click', function (event) {
      event.preventDefault();
      closePopup();
    });
    
    // popup.addEventListener('click', function (event) {
    //   const isInner = (event.path || event.composedPath()).find(item => item.classList && item.classList.contains('publuu-popup__inner'));

    //   if (isInner) return;
    
    //   closePopup();
    // });

    const iframe = document.createElement('iframe');
    iframe.setAttribute('allowFullScreen', '');
    iframe.setAttribute('allow', 'autoplay; clipboard-write');
    
    iframe.style.cssText = 'width: 100%; height: 100%; border: 0; border-radius: 5px;';
    popupInner.appendChild(iframe);
    
    document.body.appendChild(popup);

    elements.popup = popup;
    elements.popupInner = popupInner;
    elements.closeBtn = closeBtn;
    elements.iframe = iframe;

    return popup;
  };

  const createLoader = function (color, bookTitle) {
    if (elements.popup.querySelector('.popup-loader__wrapper')) {
      elements.popup.querySelector('.popup-loader__wrapper').remove();
    }

    const mainWrapper = document.createElement('div');
    const wrapper = document.createElement('div');
    const book = document.createElement('div');
    const inner = document.createElement('div');
    const left = document.createElement('div');
    const middle = document.createElement('div');
    const right = document.createElement('div');
    const list = document.createElement('ul');

    mainWrapper.className = 'popup-loader__wrapper';
    wrapper.className = 'loader__image-container';
    book.className = 'book';
    inner.className = 'inner';
    left.className = 'left';
    middle.className = 'middle';
    right.className = 'right';

    book.style = `--color: ${color}; --duration: 5s`;
    inner.appendChild(left);
    inner.appendChild(middle);
    inner.appendChild(right);

    for (let i = 0; i < 15; i++) {
      list.appendChild(document.createElement('li'));
    }

    book.appendChild(inner);
    book.appendChild(list);
    wrapper.appendChild(book);

    const title = document.createElement('div');
    title.className = 'loader__bookname';
    title.innerText = bookTitle;
    title.style.color = color;
    
    mainWrapper.appendChild(wrapper);
    mainWrapper.appendChild(title);

    elements.popupInner.appendChild(mainWrapper);
  };

  const showPopup = function(url, loaderBg, loaderColor, loaderTitle) {
    setPopupTransition(ACTION.OPEN);
    elements.iframe.src = url;
    
    elements.iframe.style.background = 'transparent';
    elements.popupInner.style.background = `${loaderBg}`;

    createLoader(loaderColor, loaderTitle);

    elements.popup.style.visibility = 'visible';
    elements.popup.style.opacity = '1';
    elements.popup.classList.add(ACTIVE_CLASSNAME);
  };

  const handleViewerMessage = (event) => {
    if (Math.min(window.innerWidth, window.innerHeight) > 768) return;

    const eventOrigin = event.origin;

    if (eventOrigin !== 'https://publuu.com') return;

    const eventData = event.data.message || event.data.data;

    if (!eventData) return;

    switch (eventData) {
      case 'publuu.viewer.popup.share.open':
      case 'publuu.viewer.popup.print.open':
      case 'publuu.viewer.popup.alert.open':
      case 'publuu.viewer.popup.video.open':
      case 'publuu.viewer.popup.source.open':
      case 'publuu.viewer.popup.gallery.open':
      case 'publuu.viewer.popup.product.open':
        elements.closeBtn.setAttribute('hidden', true);
        break;
      
      case 'publuu.viewer.popup.share.close':
      case 'publuu.viewer.popup.print.close':
      case 'publuu.viewer.popup.alert.close':
      case 'publuu.viewer.popup.video.close':
      case 'publuu.viewer.popup.source.close':
      case 'publuu.viewer.popup.gallery.close':
      case 'publuu.viewer.popup.product.close':
        elements.closeBtn.removeAttribute('hidden');
        break;

      default: 
        break;
    }
  };

  createViewerPopup();

  const buttons = document.querySelectorAll(`.${BUTTONS_SELECTOR}`);

  buttons.forEach(button => {
    button.addEventListener('click', function (event) {
      event.preventDefault();

      const url = this.getAttribute('href');
      const target = (event.path || event.composedPath()).find(item => item.classList && item.classList.contains(BUTTONS_SELECTOR));

      const loaderBg = target && target.dataset && target.dataset.loaderbg ? target.dataset.loaderbg : DEFAULT_LOADER_OPTIONS.background;
      const loaderColor = target && target.dataset && target.dataset.loadercolor ? target.dataset.loadercolor : DEFAULT_LOADER_OPTIONS.color;
      const loaderTitle = target && target.dataset && target.dataset.loadertitle ? target.dataset.loadertitle : DEFAULT_LOADER_OPTIONS.title;

      showPopup(url, loaderBg, loaderColor, loaderTitle);

      if (shouldLogAction()) {
        sendActionLog(url);
      }
    });
  });

  window.addEventListener('message', handleViewerMessage);
  window.addEventListener('beforeunload', () => {
    window.removeEventListener('message', handleViewerMessage);
  });
};

if (document.readyState === "complete" || document.readyState === "interactive") {
  initPubluuViewer();
} else {
  window.addEventListener('DOMContentLoaded', initPubluuViewer);
}
