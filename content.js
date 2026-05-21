const SORTING = [
  { key: 'date', label: 'dacie dodania' },
  { key: 'price', label: 'cenie' },
  { key: 'pricePerMeter', label: 'cenie za metr' },
  { key: 'area', label: 'powierzchni' },
]
const WIDTH = [
  { width: '200px', label: 'wąski' },
  { width: '300px', label: 'normalny' },
  { width: '400px', label: 'szeroki' },
]

function updateLayout() {
  // make full width
  const fullWidthContainer = document.querySelector('div[data-sentry-element="TabsWrapper"]');
  fullWidthContainer.style.width = '100%';

  // find the main saved ads section
  const root = document.querySelector('section[data-cy="saved-ads-content"]');
  if (!root) return;

  // Unwrap single-saved-ad sections from their day wrappers and change to horizontal layout
  const adSectionsSelector = 'section[data-cy="single-saved-ad"]';
  const adSections = root.querySelectorAll(adSectionsSelector);
  const rootSection = root.children[1]
  while (rootSection.firstChild) rootSection.removeChild(rootSection.firstChild);
  adSections.forEach((ad) => {
    ad.firstChild.style.width = WIDTH[0].width;
    rootSection.appendChild(ad)
  });
  rootSection.style.display = 'flex';
  rootSection.style.flexDirection = 'row';
  rootSection.style.gap = '0.5em';
  rootSection.style.overflowX = 'auto';
  rootSection.style.overflowY = 'hidden';

  // update section layout
  const adContainers = root.querySelectorAll('div[data-sentry-element="AdInfoContainer"]');
  adContainers.forEach((container) => {
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    // image
    const imContainer = container.querySelector('div[data-sentry-element="ImageContainer"]');
    if (imContainer) {
      imContainer.style.width = '100%';
      imContainer.style.height = '10vw';
      imContainer.querySelectorAll('img').forEach((i) => i.style.borderRadius = '16px');
    }
    // main row
    const mainRow = container.querySelector('div[data-sentry-element="MainRow"]');
    if (mainRow) {
      mainRow.style.flexDirection = 'column';
      mainRow.style.gap = '0.5em';
    }
    // price and avg price per meter
    const price = container.querySelector('div[data-sentry-element="PriceValueWrapper"]');
    if (price) {
      price.style.flexDirection = 'column';
    }
    // add new note
    const newNote = container.querySelector('button[data-sentry-component="NoteEditorButton"]');
    if (newNote) {
      newNote.removeChild(newNote.children[1])
      newNote.style.padding = '8px';
    }
    // see similar
    const similar = container.querySelector('button[data-sentry-component="SeeSimilarAdsButton"]');
    if (similar) {
      similar.removeChild(similar.children[1])
      similar.style.padding = '8px';
      similar.style.flexGrow = '0';
    }
    // address
    const address = container.querySelector('div[data-sentry-element="ContentContainer"] > div > p');
    if (address) {
      const parts = address.textContent.split(',');
      address.textContent = parts[parts.length - 1].trim();
    }
  });

  // store sorting parameters
  root.querySelectorAll(adSectionsSelector).forEach((container, i) => {
    container.dataset[SORTING[0].key] = i;
  })
  const sortingKeysAndSelectors = {
    [SORTING[1].key]: 'div[data-sentry-element="PriceValueWrapper"] h4',
    [SORTING[2].key]: 'div[data-sentry-element="PriceValueWrapper"] p',
    [SORTING[3].key]: 'dl[data-sentry-element="StyledDescriptionList"] dd:nth-child(4) span',
  };
  for (const [key, sel] of Object.entries(sortingKeysAndSelectors)) {
    const allValues = [];
    root.querySelectorAll(adSectionsSelector).forEach((container) => {
      const val = parseFloat(container.querySelector(sel).textContent.replace(/[^\d.,]/g, ""));
      allValues.push(val);
    });
    const allValuesSorted = allValues.sort((a, b) => a - b);
    root.querySelectorAll(adSectionsSelector).forEach((container) => {
      const val = parseFloat(container.querySelector(sel).textContent.replace(/[^\d.,]/g, ""));
      container.dataset[key] = allValuesSorted.indexOf(val);
    })
  }

  // remove actions and create sorting button and width button
  const actions = root.querySelector('div[data-sentry-element="ActionsWrapper"]')
  if (actions) {
    actions.style.gap = '0.5em';
    if (actions.lastChild) actions.removeChild(actions.lastChild);
    // sorting
    const stateButton = document.createElement('button');
    stateButton.textContent = 'Sortowanie po dacie dodania';
    stateButton.className = actions.firstChild.className;
    stateButton.dataset.state = '0';
    const cycleState = () => {
      const current = parseInt(stateButton.dataset.state);
      const next = (current + 1) % SORTING.length;
      stateButton.dataset.state = String(next);
      stateButton.textContent = `Sortowanie po ${SORTING[next].label}`;
      root.querySelectorAll(adSectionsSelector).forEach((container) => {
        container.style.order = parseInt(container.dataset[SORTING[next].key]);
      })
    };
    stateButton.addEventListener('click', cycleState);
    actions.appendChild(stateButton);
    // width
    const widthButton = document.createElement('button');
    widthButton.textContent = 'Układ wąski';
    widthButton.className = actions.firstChild.className;
    widthButton.dataset.state = '0';
    const cycleWidth = () => {
      const current = parseInt(widthButton.dataset.state);
      const next = (current + 1) % WIDTH.length;
      widthButton.dataset.state = String(next);
      widthButton.textContent = `Układ ${WIDTH[next].label}`;
      root.querySelectorAll(adSectionsSelector).forEach((container) => {
        container.firstChild.style.width = WIDTH[next].width;
      })
    };
    widthButton.addEventListener('click', cycleWidth);
    actions.appendChild(widthButton);
  }
}

let isUpdating = false;

function safeUpdateLayout() {
  if (isUpdating) return;
  isUpdating = true;
  try {
    console.log("Update")
    updateLayout();
  } finally {
    // release after DOM has settled
    requestAnimationFrame(() => {
      isUpdating = false;
    });
  }
}

// utility to wait for DOM ready
function onDomReady(fn) {
  if (document.readyState === "complete" || document.readyState === "interactive") fn();
  else document.addEventListener("DOMContentLoaded", fn);
}

// utility to check DOM reloads
function startObserver() {
  const target = document.body;
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.addedNodes.length || m.removedNodes.length) {
        safeUpdateLayout();
        break;
      }
    }
  });
  observer.observe(target, { childList: true, subtree: true });
  return observer;
}

// run
onDomReady(() => {
  safeUpdateLayout();
  startObserver();
});
