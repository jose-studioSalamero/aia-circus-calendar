document.addEventListener('DOMContentLoaded', function() {
  console.log('Document ready, starting calendar initialization...');

  function waitForFullCalendar() {
    if (typeof FullCalendar !== 'undefined') {
      console.log('FullCalendar is available, initializing calendar...');
      initializeCalendar();
    } else {
      console.log('FullCalendar not yet loaded, waiting...');
      setTimeout(waitForFullCalendar, 100);
    }
  }

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  function initializeCalendar() {
    var calendarLocale = 'en';
    var calendarInstance = null;

    // 🔧 CHANGED: detect if we're embedded in an iframe.
    // window.self !== window.top works even cross-origin (reference check only).
    var isEmbedded = window.self !== window.top;
    console.log('Calendar running embedded in iframe:', isEmbedded);

    function normalizeLocale(locale) {
      if (!locale) return 'en';
      const normalized = String(locale).trim().toLowerCase();
      if (normalized === 'zh-hk' || normalized === 'zh-hant' || normalized === 'zh-hant-hk' || normalized === 'zh-tw') return 'zh-tw';
      if (normalized === 'zh-cn' || normalized === 'zh-hans' || normalized === 'zh-hans-hk' || normalized === 'zh-sg') return 'zh-cn';
      if (normalized === 'zh') return 'zh-cn';
      return 'en';
    }

    function applyLocale(locale) {
      calendarLocale = normalizeLocale(locale);
      console.log('Applying calendar locale:', calendarLocale);

      if (calendarInstance) {
        calendarInstance.setOption('locale', calendarLocale);
      }

      document.documentElement.lang = calendarLocale === 'en' ? 'en' : (calendarLocale === 'zh-tw' ? 'zh-Hant' : 'zh-Hans');

      setTimeout(function() {
        document.querySelectorAll('.fc-button').forEach(function(button) {
          const label = button.getAttribute('aria-label') || button.textContent.trim();
          const isMonth = label.toLowerCase().includes('month');
          const isWeek = label.toLowerCase().includes('week');
          const isDay = label.toLowerCase().includes('day');

          if (calendarLocale === 'zh-tw') {
            if (isMonth) button.textContent = '月';
            if (isWeek) button.textContent = '週';
            if (isDay) button.textContent = '日';
          } else if (calendarLocale === 'zh-cn') {
            if (isMonth) button.textContent = '月';
            if (isWeek) button.textContent = '周';
            if (isDay) button.textContent = '日';
          }
        });
      }, 100);
    }

    function detectLocale() {
      const currentPath = window.location.pathname;
      let detectedLocale = 'en';

      console.log('Current path:', currentPath);

      if (currentPath.includes('/zh-hant-hk/') || currentPath.includes('/hk/')) {
        detectedLocale = 'zh-tw';
      } else if (currentPath.includes('/zh-hans-hk/') || currentPath.includes('/zh-cn/')) {
        detectedLocale = 'zh-cn';
      } else if (currentPath.includes('/zh/')) {
        detectedLocale = 'zh-cn';
      }

      return normalizeLocale(detectedLocale);
    }

    function translateViewButtons() {
      const currentPath = window.location.pathname;
      let locale = detectLocale();

      if (currentPath.includes('/zh-hant-hk/') || currentPath.includes('/hk/') || locale === 'zh-tw') {
        setTimeout(function() {
          document.querySelectorAll('.fc-button').forEach(function(button) {
            const label = (button.getAttribute('aria-label') || button.textContent || '').toLowerCase();
            if (label.includes('month')) button.textContent = '月';
            if (label.includes('week')) button.textContent = '週';
            if (label.includes('day')) button.textContent = '日';
          });
        }, 100);
      } else if (currentPath.includes('/zh-hans-hk/') || currentPath.includes('/zh-cn/') || locale === 'zh-cn') {
        setTimeout(function() {
          document.querySelectorAll('.fc-button').forEach(function(button) {
            const label = (button.getAttribute('aria-label') || button.textContent || '').toLowerCase();
            if (label.includes('month')) button.textContent = '月';
            if (label.includes('week')) button.textContent = '周';
            if (label.includes('day')) button.textContent = '日';
          });
        }, 100);
      }
    }

    window.addEventListener('message', function(event) {
      if (!event.data || !event.data.type) return;
      if (event.data.type === 'calendar:set-locale') {
        applyLocale(event.data.locale);
      }
      if (event.data.type === 'calendar:request-locale') {
        event.source && event.source.postMessage({
          type: 'calendar:set-locale',
          locale: calendarLocale
        }, '*');
      }
    });

    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'calendar:request-locale' }, '*');
    }

    var calendarEl = document.getElementById('divCalendar');
    if (!calendarEl) {
      console.error('Calendar container #divCalendar not found!');
      return;
    }

    var myEvents = [];

    if (typeof $ !== 'undefined') {
      $('.ec-col-item').each(function(){
        var eventTitle = $(this).find('.title').text();
        var startDate = $(this).find('.start-date').text();
        var startEnd = $(this).find('.end-date').text();
        var eventUrl = $(this).find('.url').text();
        var eventAllday = $(this).find('.allday').text();
        var eventClassName = $(this).find('.classname').text();
        var webflowLink = $(this).find('.webflow-link').attr('href');

        myEvents.push({
          title: eventTitle,
          start: startDate,
          end: startEnd,
          url: webflowLink,
          allDay: eventAllday === 'true',
          className: eventClassName
        });
      });
    }

    var eventMapping = {
      '2026-12-22': { '18:30': '2004855135680', '20:30': '2004877104389' },
      '2026-12-23': { '16:30': '2005442283856', '18:30': '2005442286865' },
      '2026-12-24': { '14:30': '2004855330262', '16:30': '2004877133476', '18:30': '2004877135482', '20:30': '2004877136485' },
      '2026-12-25': { '14:30': '2004877151530', '16:30': '2004877153536', '18:30': '2004877155542', '20:30': '2004877156545' },
      '2026-12-26': { '14:30': '2004877183626', '16:30': '2004877179614', '18:30': '2004877180617', '20:30': '2004877182623' },
      '2026-12-27': { '14:30': '2004877195662', '16:30': '2004877198671', '18:30': '2004877201680' },
      '2026-12-28': { '16:30': '2004855274094', '18:30': '2004877525649' },
      '2026-12-29': { '16:30': '2004877549721', '18:30': '2004877550724' },
      '2026-12-30': { '16:30': '2004879141482', '18:30': '2004879142485' },
      '2026-12-31': { '14:30': '2004877220737', '16:30': '2004877221740', '18:30': '2004877223746', '20:30': '2004877224749' },
      '2027-01-01': { '14:30': '2004877225752', '16:30': '2004877226755', '18:30': '2004877227758' },
      '2027-01-02': { '18:30': '2004879157530' },
      '2027-01-03': { '14:30': '2004879178593', '18:30': '2004879174581' },
      '2027-01-05': { '18:30': '2004877132473' },
      '2027-01-06': { '18:30': '2004877147518' },
      '2027-01-07': { '16:30': '2004877171590', '18:30': '2004877154539' },
      '2027-01-08': { '14:30': '2004879186617', '16:30': '2004879188623' },
      '2027-01-09': { '14:30': '2004879200659', '18:30': '2004879201662' },
      '2027-01-10': { '14:30': '2004879217710', '18:30': '2004879220719' },
      '2027-01-12': { '16:30': '2004877187638', '18:30': '2004877181620' },
      '2027-01-13': { '16:30': '2004877193656', '18:30': '2004877199674' },
      '2027-01-14': { '16:30': '2004877216725', '18:30': '2004877215722' },
      '2027-01-17': { '18:30': '2004879225734' },
      '2027-02-02': { '18:30': '2004877419331' },
      '2027-02-03': { '18:30': '2004877421337' },
      '2027-02-04': { '16:30': '2004877423343', '18:30': '2004877425349' },
      '2027-02-05': { '14:30': '2004879483505', '16:30': '2004879485511', '18:30': '2004879486514' },
      '2027-02-06': { '14:30': '2004877429361', '16:30': '2004877431367', '18:30': '2004877433373' },
      '2027-02-07': { '14:30': '2004877434376', '16:30': '2004877443403', '18:30': '2004877438388' },
      '2027-02-08': { '14:30': '2004877463463', '16:30': '2004877465469', '18:30': '2004877467475' },
      '2027-02-09': { '14:30': '2004877468478', '16:30': '2004877469481', '18:30': '2004877470484' },
      '2027-02-10': { '14:30': '2004879524628', '16:30': '2004879526634', '18:30': '2004879528640' },
      '2027-02-11': { '14:30': '2004879557727', '16:30': '2004879560736', '18:30': '2004879562742' },
      '2027-02-12': { '14:30': '2004879649000', '16:30': '2004879650003' },
      '2027-02-13': { '14:30': '2004879688117', '16:30': '2004879690123', '18:30': '2004879692129' },
      '2027-02-14': { '14:30': '2004879716201', '16:30': '2004879815498', '18:30': '2004879816501' },
      '2027-02-17': { '18:30': '2004877426352' },
      '2027-02-18': { '18:30': '2004877430364' },
      '2027-02-19': { '16:30': '2004877437385', '18:30': '2004877440394' },
      '2027-02-20': { '14:30': '2004879829540', '16:30': '2004879830543', '18:30': '2004879834555' },
      '2027-02-21': { '14:30': '2004879874675', '16:30': '2004879876681', '18:30': '2004879877684' }
    };

    var offPeakDates = [
      '2026-12-22',
      '2026-12-23',
      '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08',
      '2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14',
      '2027-01-18', '2027-01-19', '2027-01-20', '2027-01-21', '2027-01-22',
      '2027-01-25', '2027-01-26', '2027-01-27', '2027-01-28', '2027-01-29',
      '2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04',
      '2027-02-15', '2027-02-16', '2027-02-17', '2027-02-18', '2027-02-19'
    ];

    var peakDates = [
      '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-31',
      '2027-01-01',
      '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09'
    ];

    var standardDates = [
      '2026-12-28', '2026-12-29', '2026-12-30',
      '2027-01-02', '2027-01-03',
      '2027-01-09', '2027-01-10', '2027-01-17',
      '2027-01-23', '2027-01-24', '2027-01-30', '2027-01-31',
      '2027-02-05', '2027-02-10', '2027-02-11', '2027-02-12', '2027-02-13', '2027-02-14',
      '2027-02-20', '2027-02-21'
    ];
    var closedDates = ['2027-01-15', '2027-01-16'];

    function getPricingType(dateStr) {
      if (offPeakDates.includes(dateStr)) return 'off-peak';
      if (peakDates.includes(dateStr)) return 'peak';
      if (standardDates.includes(dateStr)) return 'standard';
      if (closedDates.includes(dateStr)) return 'closed';
      return 'unavailable';
    }

    function generateShowEvents() {
      var showEvents = [];
      var showTimes = [
        { time: '14:30', display: '2:30 PM' },
        { time: '16:30', display: '4:30 PM' },
        { time: '18:30', display: '6:30 PM' },
        { time: '20:30', display: '8:30 PM' }
      ];

      var allAvailableDates = [...offPeakDates, ...peakDates, ...standardDates];

      allAvailableDates.forEach(function(dateStr) {
        if (eventMapping[dateStr]) {
          showTimes.forEach(function(showTime) {
            var eventId = eventMapping[dateStr][showTime.time];
            if (eventId) {
              var startDateTime = dateStr + 'T' + showTime.time + ':00';
              var endTime = parseInt(showTime.time.split(':')[0]) + 1;
              var endTimeStr = (endTime < 10 ? '0' : '') + endTime + ':' + showTime.time.split(':')[1];
              var endDateTime = dateStr + 'T' + endTimeStr + ':00';
              var pricingType = getPricingType(dateStr);

              showEvents.push({
                title: 'AIA Circus Show',
                start: startDateTime,
                end: endDateTime,
                className: 'circus-show circus-' + pricingType,
                display: 'block',
                extendedProps: {
                  eventId: eventId,
                  dateStr: dateStr,
                  showTime: showTime.display,
                  pricingType: pricingType
                }
              });
            }
          });
        }
      });

      console.log('Generated', showEvents.length, 'show events');
      return showEvents;
    }

    var showEvents = generateShowEvents();
    myEvents = myEvents.concat(showEvents);

    var currentViewDate = new Date('2026-12-01');

    // --- Local (non-embedded / standalone) Eventbrite widget support ---
    // Only used as a fallback when this page is NOT inside an iframe.
    var widgetsInitialized = false;
    var createdButtons = {};

    function createStaticWidgetsOnce() {
      if (widgetsInitialized || !window.EBWidgets) {
        return;
      }

      console.log('Creating static widgets for all events (standalone mode)...');

      var buttonContainer = document.createElement('div');
      buttonContainer.id = 'eventbrite-buttons-container';
      buttonContainer.style.display = 'none';
      document.body.appendChild(buttonContainer);

      var processedEventIds = new Set();
      Object.keys(eventMapping).forEach(function(dateStr) {
        var eventData = eventMapping[dateStr];
        Object.keys(eventData).forEach(function(timeKey) {
          var eventId = eventData[timeKey];
          if (processedEventIds.has(eventId)) return;
          processedEventIds.add(eventId);

          var buttonId = 'eventbrite-widget-modal-trigger-' + eventId;
          var button = document.createElement('button');
          button.id = buttonId;
          button.type = 'button';
          button.textContent = 'Buy Tickets';
          button.style.display = 'none';
          buttonContainer.appendChild(button);

          try {
            window.EBWidgets.createWidget({
              widgetType: 'checkout',
              eventId: eventId,
              modal: true,
              modalTriggerElementId: buttonId,
              onOrderComplete: function() {
                console.log('Order complete for event:', eventId);
              }
            });
            createdButtons[eventId] = button;
          } catch (error) {
            console.error('Error creating widget for event:', eventId, error);
          }
        });
      });

      widgetsInitialized = true;
      console.log('All static widgets created successfully (standalone mode)');
    }

    function loadEventbriteScript() {
      if (!window.EBWidgets && !document.querySelector('script[src*="eb_widgets.js"]')) {
        var script = document.createElement('script');
        script.src = 'https://www.eventbrite.hk/static/widgets/eb_widgets.js';
        script.onload = function() {
          console.log('Eventbrite script loaded successfully (standalone mode)');
          setTimeout(createStaticWidgetsOnce, 100);
        };
        script.onerror = function() {
          console.error('Failed to load Eventbrite script');
        };
        document.head.appendChild(script);
      } else if (window.EBWidgets) {
        setTimeout(createStaticWidgetsOnce, 100);
      }
    }

    function openEventbriteLocally(eventId) {
      var button = createdButtons[eventId];
      if (!button) {
        console.error('No local button found for event:', eventId);
        return;
      }

      // 🔧 Apply scroll-lock at ALL breakpoints, not just mobile.
      var scrollY = window.pageYOffset || document.documentElement.scrollTop;
      var scrollX = window.pageXOffset || document.documentElement.scrollLeft;

      function restoreScroll() {
        window.scrollTo(scrollX, scrollY);
      }

      function guardScrollForAWhile(durationMs) {
        var start = performance.now();
        function tick() {
          restoreScroll();
          if (performance.now() - start < durationMs) {
            requestAnimationFrame(tick);
          }
        }
        tick();
      }

      function onHashOrPopState() {
        restoreScroll();
      }
      window.addEventListener('hashchange', onHashOrPopState);
      window.addEventListener('popstate', onHashOrPopState);

      restoreScroll();
      button.click();
      restoreScroll();
      guardScrollForAWhile(1500);

      setTimeout(function() {
        window.removeEventListener('hashchange', onHashOrPopState);
        window.removeEventListener('popstate', onHashOrPopState);
      }, 2000);
    }
    // --- End standalone fallback support ---

    // 🔧 CHANGED: resolves eventId, then either asks the parent page to open
    // checkout (when embedded) or opens it locally (standalone fallback).
    function openEventbriteForDate(dateStr, showTime) {
      var eventData = eventMapping[dateStr];
      var eventId = null;

      if (eventData) {
        if (showTime) {
          var timeKey = showTime.replace(' PM', '').replace(' AM', '');
          if (showTime.includes('PM') && !timeKey.startsWith('12')) {
            var hour = parseInt(timeKey.split(':')[0]) + 12;
            timeKey = hour + ':30';
          } else if (showTime.includes('AM') && timeKey.startsWith('12')) {
            timeKey = '00:30';
          } else if (showTime.includes('AM')) {
            timeKey = timeKey.split(':')[0].padStart(2, '0') + ':30';
          }
          eventId = eventData[timeKey];
          console.log('Looking for time key:', timeKey, 'Found eventId:', eventId);
        } else {
          eventId = Object.values(eventData)[0];
          console.log('No specific time, using first event:', eventId);
        }
      }

      if (!eventId) {
        console.log('No event ID found for date:', dateStr, 'time:', showTime);
        return;
      }

      // 🔧 CHANGED: if embedded in an iframe, hand off to the parent page so
      // the Eventbrite modal renders full-page instead of being clipped.
      if (isEmbedded) {
        console.log('Embedded mode: requesting parent to open checkout for event:', eventId);
        window.parent.postMessage({
          type: 'calendar:open-checkout',
          eventId: eventId,
          dateStr: dateStr,
          showTime: showTime
        }, '*');
        return;
      }

      // Standalone mode: open locally.
      openEventbriteLocally(eventId);
    }

    function getMainMonthFromView(viewStart, viewEnd) {
      var midPoint = new Date(viewStart.getTime() + (viewEnd.getTime() - viewStart.getTime()) / 2);
      return midPoint;
    }

    function isDateSelectable(date, viewDate) {
      if (!viewDate || !calendar) {
        return true;
      }
      if (calendar.view.type === 'dayGridMonth') {
        return date.getMonth() === viewDate.getMonth() && date.getFullYear() === viewDate.getFullYear();
      }
      return true;
    }

    function applyClassToDate(info) {
      var dateStr = info.date.toISOString().split('T')[0];
      var isSelectable = isDateSelectable(info.date, currentViewDate);

      info.el.classList.remove('off-peak', 'peak', 'standard', 'closed', 'disabled-date');

      if (!isSelectable && calendar && calendar.view.type === 'dayGridMonth') {
        info.el.classList.add('disabled-date');
        return;
      }

      if (offPeakDates.includes(dateStr)) {
        info.el.classList.add('off-peak');
      } else if (peakDates.includes(dateStr)) {
        info.el.classList.add('peak');
      } else if (standardDates.includes(dateStr)) {
        info.el.classList.add('standard');
      } else if (closedDates.includes(dateStr)) {
        info.el.classList.add('closed');
      }

      if (eventMapping[dateStr]) {
        info.el.style.cursor = 'pointer';
        info.el.setAttribute('title', 'Click to purchase tickets');
      }
    }

    function applyAllDateClassesAllViews() {
      setTimeout(function() {
        document.querySelectorAll('.fc-daygrid-day[data-date]').forEach(function(dayEl) {
          var dateStr = dayEl.getAttribute('data-date');
          if (dateStr) {
            applyColorToElement(dayEl, dateStr);
          }
        });
        applyHeaderStyling();
      }, 50);
    }

    function applyHeaderStyling() {
      setTimeout(function() {
        document.querySelectorAll('.fc-col-header-cell').forEach(function(headerCell) {
          var dateAttr = headerCell.getAttribute('data-date');
          if (!dateAttr) {
            var dayCol = headerCell.closest('.fc-daygrid-day, .fc-timegrid-col');
            if (dayCol) {
              dateAttr = dayCol.getAttribute('data-date');
            }
          }

          if (dateAttr) {
            var date = new Date(dateAttr);
            var isSelectable = isDateSelectable(date, currentViewDate);

            headerCell.classList.remove('off-peak', 'peak', 'standard', 'closed', 'disabled-date');

            if (!isSelectable) {
              headerCell.classList.add('disabled-date');
              return;
            }

            if (offPeakDates.includes(dateAttr)) {
              headerCell.classList.add('off-peak');
            } else if (peakDates.includes(dateAttr)) {
              headerCell.classList.add('peak');
            } else if (standardDates.includes(dateAttr)) {
              headerCell.classList.add('standard');
            } else if (closedDates.includes(dateAttr)) {
              headerCell.classList.add('closed');
            }
          }
        });

        if (calendar && calendar.view && calendar.view.type === 'timeGridDay') {
          var currentDate = null;

          var timegridCol = document.querySelector('.fc-timegrid-col[data-date]');
          if (timegridCol) {
            currentDate = timegridCol.getAttribute('data-date');
          }

          if (!currentDate) {
            var headerCell = document.querySelector('.fc-col-header-cell[data-date]');
            if (headerCell) {
              currentDate = headerCell.getAttribute('data-date');
            }
          }

          if (!currentDate) {
            var viewDate = new Date(calendar.view.currentStart);
            viewDate.setDate(viewDate.getDate() + 1);
            currentDate = viewDate.toISOString().split('T')[0];
          }

          document.querySelectorAll('.fc-col-header-cell').forEach(function(headerCell) {
            headerCell.classList.add('day-view-header');
            headerCell.classList.remove('off-peak', 'peak', 'standard', 'closed', 'disabled-date');
          });

          var date = new Date(currentDate);
          var isSelectable = isDateSelectable(date, currentViewDate);
          var dayClass = '';

          if (!isSelectable) {
            dayClass = 'disabled-day';
          } else if (offPeakDates.includes(currentDate)) {
            dayClass = 'off-peak-day';
          } else if (peakDates.includes(currentDate)) {
            dayClass = 'peak-day';
          } else if (standardDates.includes(currentDate)) {
            dayClass = 'standard-day';
          } else if (closedDates.includes(currentDate)) {
            dayClass = 'closed-day';
          }

          document.querySelectorAll('.fc-timegrid-slot.fc-timegrid-slot-lane').forEach(function(slot) {
            slot.classList.remove('off-peak-day', 'peak-day', 'standard-day', 'closed-day', 'disabled-day');
            if (dayClass) {
              slot.classList.add(dayClass);
            }
          });
        } else {
          document.querySelectorAll('.fc-col-header-cell').forEach(function(headerCell) {
            headerCell.classList.remove('day-view-header');
          });
          document.querySelectorAll('.fc-timegrid-slot.fc-timegrid-slot-lane').forEach(function(slot) {
            slot.classList.remove('off-peak-day', 'peak-day', 'standard-day', 'closed-day', 'disabled-day');
          });
        }
      }, 100);
    }

    function applyColorToElement(element, dateStr) {
      var date = new Date(dateStr);
      var isSelectable = isDateSelectable(date, currentViewDate);

      element.classList.remove('off-peak', 'peak', 'standard', 'closed', 'disabled-date');

      if (!isSelectable && calendar && calendar.view.type === 'dayGridMonth') {
        element.classList.add('disabled-date');
        return;
      }

      if (offPeakDates.includes(dateStr)) {
        element.classList.add('off-peak');
      } else if (peakDates.includes(dateStr)) {
        element.classList.add('peak');
      } else if (standardDates.includes(dateStr)) {
        element.classList.add('standard');
      } else if (closedDates.includes(dateStr)) {
        element.classList.add('closed');
      }

      if (eventMapping[dateStr]) {
        element.style.cursor = 'pointer';
        element.setAttribute('title', 'Click to purchase tickets');
      }
    }

    function removeDayCharacter() {
      setTimeout(function() {
        const dayNumbers = document.querySelectorAll('.fc-daygrid-day-number');
        dayNumbers.forEach(function(element) {
          if (element.textContent) {
            element.textContent = element.textContent
              .replace('日', '')
              .replace('號', '')
              .replace('号', '')
              .trim();
          }
        });
      }, 50);
    }

    const debouncedApplyClasses = debounce(applyAllDateClassesAllViews, 100);
    const debouncedRemoveDayChar = debounce(removeDayCharacter, 100);

    try {
      calendarLocale = detectLocale();
      var calendar = new FullCalendar.Calendar(calendarEl, {
        locale: calendarLocale,
        timezone: 'Asia/Hong_Kong',
        dayNumberFormat: { day: 'numeric' },
        dayHeaderFormat: { weekday: 'short' },
        titleFormat: { year: 'numeric', month: 'long' },
        initialView: 'dayGridMonth',
        height: 'auto',
        firstDay: 1,
        allDaySlot: false,
        slotMinTime: '14:30:00',
        slotMaxTime: '21:30:00',
        slotDuration: '00:30:00',
        eventMinHeight: 25,
        eventShortHeight: 20,

        views: {
          timeGridWeek: {
            dayHeaderFormat: { weekday: 'short', month: 'short', day: 'numeric' },
            slotLabelFormat: { hour: 'numeric', minute: '2-digit', meridiem: 'short' }
          },
          timeGridDay: {
            dayHeaderFormat: { weekday: 'long', month: 'long', day: 'numeric' },
            slotLabelFormat: { hour: 'numeric', minute: '2-digit', meridiem: 'short' }
          }
        },

        headerToolbar: {
          left: 'prev,next',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        validRange: {
          start: '2026-12-01',
          end: '2027-02-28'
        },
        initialDate: '2026-12-01',
        events: myEvents,
        selectable: true,
        fixedWeekCount: false,
        showNonCurrentDates: false,

        dayCellContent: function(info) {
          return { html: info.dayNumberText.replace(/[日號号]/g, '') };
        },

        eventContent: function(info) {
          if (info.event.classNames.includes('circus-show')) {
            var showTime = info.event.extendedProps.showTime;
            var view = info.view.type;

            if (view === 'dayGridMonth') {
              var timeOnly = showTime.replace(' PM', '').replace(' AM', '');
              return { html: '<div style="font-size: 12px; color: black; line-height: 1; padding: 1px;">' + timeOnly + '</div>' };
            } else {
              return { html: '<div style="font-size: 11px; font-weight: bold; color: black;">' + showTime + '</div>' };
            }
          }
          return true;
        },

        eventClick: function(info) {
          if (info.jsEvent) {
            info.jsEvent.preventDefault();
            info.jsEvent.stopPropagation();
          }

          var event = info.event;
          var eventId = event.extendedProps.eventId;
          var dateStr = event.extendedProps.dateStr;
          var showTime = event.extendedProps.showTime;

          if (eventId && dateStr && showTime) {
            console.log('Event clicked:', dateStr, 'Time:', showTime, 'Opening Eventbrite...');
            openEventbriteForDate(dateStr, showTime);
            return false;
          } else {
            console.log('Missing event data - eventId:', eventId, 'dateStr:', dateStr, 'showTime:', showTime);
          }
        },
        datesSet: function(info) {
          if (calendar.view.type === 'dayGridMonth') {
            var mainMonth = getMainMonthFromView(info.start, info.end);
            currentViewDate = new Date(mainMonth.getFullYear(), mainMonth.getMonth(), 1);
          } else {
            currentViewDate = null;
          }

          debouncedApplyClasses();
          debouncedRemoveDayChar();
          translateViewButtons();
        },
        dayCellDidMount: function(info) {
          applyClassToDate(info);
        },

        eventDidMount: function(info) {
          if (info.event.classNames.includes('circus-show')) {
            info.el.style.backgroundColor = 'white';
            info.el.style.borderColor = '#ddd';
            info.el.style.color = 'black';
            info.el.style.cursor = 'pointer';
            info.el.setAttribute('title', 'Click to purchase tickets');
            info.el.style.display = 'block';
          }
        }
      });

      calendarInstance = calendar;

      // 🔧 CHANGED: only load the Eventbrite widget script locally when
      // NOT embedded — when embedded, the parent page owns Eventbrite.
      if (!isEmbedded) {
        loadEventbriteScript();
      }

      calendar.render();
      applyLocale(calendarLocale);
      translateViewButtons();
      applyAllDateClassesAllViews();
      removeDayCharacter();

      console.log('Calendar initialized successfully with locale:', calendarLocale);
      console.log('Total events loaded:', myEvents.length);

    } catch (error) {
      console.error('Error initializing FullCalendar:', error);
    }
  }

  waitForFullCalendar();
});