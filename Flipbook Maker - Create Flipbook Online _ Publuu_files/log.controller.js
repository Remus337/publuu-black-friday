class LogController {
  #LOG_ENDPOINT = "https://api1.publuu.com/log";

  #LOG_CODE = "WEBPAGE_LOG_CONTROLLER";
  #ACTIONS = {
    CLICK: "click",
    SCROLL: "scroll"
  };

  constructor() {
    this.#initialize();
  }

  #initialize() {
    const logElements = Array.from(document.querySelectorAll('[data-log]'));
    if (logElements.length === 0) return;

    logElements.forEach(logElement => {
      const logType = logElement.dataset.log;

      switch (logType) {
        case this.#ACTIONS.CLICK: 
          return this.#handleActionClick(logElement);

        case this.#ACTIONS.SCROLL: 
          return this.#handleActionScroll(logElement);
      }
    });
  }

  #handleActionClick(element) {
    const self = this;

    element.addEventListener('click', function() {
      const logInfo = this.dataset.logInfo;
      const logData = {
        action: "CLICK",
        data: { logInfo }
      };

      self.#sendLog(logData);
    });
  }

  #handleActionScroll(element) {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        const target = entries[0].target;
        const logInfo = target.dataset.logInfo;
        const logData = {
          action: "SCROLL",
          data: { logInfo }
        };

        observer.unobserve(target);
        this.#sendLog(logData);
      }
    });

    observer.observe(element);
  }
  
  async #sendLog(logData) {
    const data = Object.assign({}, logData, {
      code: this.#LOG_CODE,
      data: Object.assign({}, logData.data, {
        pathname: window.location.pathname
      }),
    });

    try {
      await fetch(this.#LOG_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.log(`An error has occurred while sending log. Error: ${err}`);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => new LogController());