// Sale Countdown Custom Tool for Unlayer
// This file should be hosted publicly and the URL passed to customJS

// 1. Register the DateTime Picker Widget
unlayer.registerPropertyEditor({
  name: 'countdown_date_picker',
  Widget: unlayer.createWidget({
    render(value) {
      return `
        <div style="padding:10px;">
          <label style="display:block; font-size:12px; font-weight:bold; margin-bottom:5px;">Sale End Date</label>
          <input 
            id="timer_date" 
            type="datetime-local" 
            value="${value || ''}" 
            style="width:100%; padding:8px; border:1px solid #ccc; border-radius:4px; font-size:13px;"
          />
          <p style="margin-top:6px; font-size:11px; color:#888;">Timer will countdown to this date.</p>
        </div>
      `;
    },
    mount(node, value, updateValue) {
      var input = node.querySelector('#timer_date');
      input.onchange = function() {
        updateValue(input.value);
      };
    }
  })
});

// 2. Register the Countdown Tool
unlayer.registerTool({
  name: 'sale_countdown',
  label: 'Sale Countdown',
  icon: 'fa-clock',
  supportedDisplayModes: ['web', 'email'],
  options: {
    default: {
      title: null
    },
    timer: {
      title: 'Timer Settings',
      position: 1,
      options: {
        end_date: {
          label: 'End Date',
          defaultValue: '',
          widget: 'countdown_date_picker'
        }
      }
    },
    style: {
      title: 'Style',
      position: 2,
      options: {
        backgroundColor: {
          label: 'Background',
          defaultValue: '#1a1a2e',
          widget: 'color_picker'
        },
        boxColor: {
          label: 'Box Color',
          defaultValue: '#333333',
          widget: 'color_picker'
        },
        textColor: {
          label: 'Text Color',
          defaultValue: '#ffffff',
          widget: 'color_picker'
        }
      }
    }
  },
  values: {},
  renderer: {
    Viewer: unlayer.createViewer({
      render(values) {
        var targetDate = values.end_date;
        var bgColor = values.backgroundColor || '#1a1a2e';
        var boxColor = values.boxColor || '#333333';
        var textColor = values.textColor || '#ffffff';

        // No date selected - show placeholder
        if (!targetDate) {
          return '<div style="padding:30px; text-align:center; border:2px dashed #ccc; background:' + bgColor + '; color:#888; font-family:Arial,sans-serif;"><strong>Countdown Timer</strong><br/>Select an end date in the sidebar.</div>';
        }

        // Calculate time remaining
        var end = new Date(targetDate).getTime();
        var now = Date.now();
        var diff = Math.max(0, end - now);

        var days = Math.floor(diff / 86400000);
        var hours = Math.floor((diff % 86400000) / 3600000);
        var mins = Math.floor((diff % 3600000) / 60000);
        var secs = Math.floor((diff % 60000) / 1000);

        if (diff <= 0) {
          return '<div style="padding:30px; text-align:center; background:' + bgColor + '; font-family:Arial,sans-serif;"><span style="font-size:28px; font-weight:bold; color:' + textColor + ';">SALE ENDED</span></div>';
        }

        var boxStyle = 'display:inline-block; background:' + boxColor + '; color:' + textColor + '; padding:15px 20px; border-radius:8px; min-width:60px; text-align:center; margin:5px;';
        var numStyle = 'font-size:32px; font-weight:bold; display:block;';
        var lblStyle = 'font-size:11px; text-transform:uppercase; opacity:0.7; margin-top:5px;';

        return '<div style="display:flex; justify-content:center; flex-wrap:wrap; padding:25px; background:' + bgColor + '; font-family:Arial,sans-serif;">' +
          '<div style="' + boxStyle + '"><span style="' + numStyle + '">' + String(days).padStart(2,'0') + '</span><span style="' + lblStyle + '">Days</span></div>' +
          '<div style="' + boxStyle + '"><span style="' + numStyle + '">' + String(hours).padStart(2,'0') + '</span><span style="' + lblStyle + '">Hours</span></div>' +
          '<div style="' + boxStyle + '"><span style="' + numStyle + '">' + String(mins).padStart(2,'0') + '</span><span style="' + lblStyle + '">Mins</span></div>' +
          '<div style="' + boxStyle + '"><span style="' + numStyle + '">' + String(secs).padStart(2,'0') + '</span><span style="' + lblStyle + '">Secs</span></div>' +
        '</div>';
      }
    }),
    exporters: {
      web: function(values) {
        var targetDate = values.end_date;
        var bgColor = values.backgroundColor || '#1a1a2e';
        var boxColor = values.boxColor || '#333333';
        var textColor = values.textColor || '#ffffff';

        if (!targetDate) {
          return '<div style="padding:30px; text-align:center; background:' + bgColor + '; color:' + textColor + '; font-family:Arial,sans-serif;">No countdown date set</div>';
        }

        var id = 'cd_' + Math.random().toString(36).substr(2,9);
        var boxStyle = 'display:inline-block; background:' + boxColor + '; color:' + textColor + '; padding:15px 20px; border-radius:8px; min-width:60px; text-align:center; margin:5px;';
        var numStyle = 'font-size:32px; font-weight:bold; display:block;';
        var lblStyle = 'font-size:11px; text-transform:uppercase; opacity:0.7; margin-top:5px;';

        var html = '<div id="' + id + '" style="display:flex; justify-content:center; flex-wrap:wrap; padding:25px; background:' + bgColor + '; font-family:Arial,sans-serif;">' +
          '<div style="' + boxStyle + '"><span class="d" style="' + numStyle + '">00</span><span style="' + lblStyle + '">Days</span></div>' +
          '<div style="' + boxStyle + '"><span class="h" style="' + numStyle + '">00</span><span style="' + lblStyle + '">Hours</span></div>' +
          '<div style="' + boxStyle + '"><span class="m" style="' + numStyle + '">00</span><span style="' + lblStyle + '">Mins</span></div>' +
          '<div style="' + boxStyle + '"><span class="s" style="' + numStyle + '">00</span><span style="' + lblStyle + '">Secs</span></div>' +
        '</div>';

        html += '<script>(function(){var end=new Date("' + targetDate + '").getTime(),el=document.getElementById("' + id + '");function tick(){var diff=Math.max(0,end-Date.now());if(diff<=0){el.innerHTML="<span style=\\"font-size:28px;font-weight:bold;color:' + textColor + ';\\">SALE ENDED</span>";el.style.justifyContent="center";return}el.querySelector(".d").textContent=String(Math.floor(diff/86400000)).padStart(2,"0");el.querySelector(".h").textContent=String(Math.floor((diff%86400000)/3600000)).padStart(2,"0");el.querySelector(".m").textContent=String(Math.floor((diff%3600000)/60000)).padStart(2,"0");el.querySelector(".s").textContent=String(Math.floor((diff%60000)/1000)).padStart(2,"0");setTimeout(tick,1000)}tick()})();</script>';

        return html;
      },
      email: function(values) {
        var targetDate = values.end_date;
        var bgColor = values.backgroundColor || '#1a1a2e';
        var boxColor = values.boxColor || '#333333';
        var textColor = values.textColor || '#ffffff';

        if (!targetDate) {
          return '<table width="100%" style="background:' + bgColor + ';"><tr><td style="padding:30px;text-align:center;font-family:Arial,sans-serif;color:' + textColor + ';">No countdown date set</td></tr></table>';
        }

        var end = new Date(targetDate).getTime();
        var now = Date.now();
        var diff = Math.max(0, end - now);

        if (diff <= 0) {
          return '<table width="100%" style="background:' + bgColor + ';"><tr><td style="padding:30px;text-align:center;font-family:Arial,sans-serif;"><span style="font-size:28px;font-weight:bold;color:' + textColor + ';">SALE ENDED</span></td></tr></table>';
        }

        var days = String(Math.floor(diff / 86400000)).padStart(2,'0');
        var hours = String(Math.floor((diff % 86400000) / 3600000)).padStart(2,'0');
        var mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2,'0');
        var secs = String(Math.floor((diff % 60000) / 1000)).padStart(2,'0');

        return '<table width="100%" style="background:' + bgColor + ';font-family:Arial,sans-serif;"><tr><td style="padding:25px;text-align:center;"><table align="center" cellpadding="5"><tr>' +
          '<td style="background:' + boxColor + ';border-radius:8px;padding:15px 20px;text-align:center;min-width:60px;"><span style="font-size:32px;font-weight:bold;color:' + textColor + ';display:block;">' + days + '</span><span style="font-size:11px;color:' + textColor + ';opacity:0.7;text-transform:uppercase;">Days</span></td>' +
          '<td style="background:' + boxColor + ';border-radius:8px;padding:15px 20px;text-align:center;min-width:60px;"><span style="font-size:32px;font-weight:bold;color:' + textColor + ';display:block;">' + hours + '</span><span style="font-size:11px;color:' + textColor + ';opacity:0.7;text-transform:uppercase;">Hours</span></td>' +
          '<td style="background:' + boxColor + ';border-radius:8px;padding:15px 20px;text-align:center;min-width:60px;"><span style="font-size:32px;font-weight:bold;color:' + textColor + ';display:block;">' + mins + '</span><span style="font-size:11px;color:' + textColor + ';opacity:0.7;text-transform:uppercase;">Mins</span></td>' +
          '<td style="background:' + boxColor + ';border-radius:8px;padding:15px 20px;text-align:center;min-width:60px;"><span style="font-size:32px;font-weight:bold;color:' + textColor + ';display:block;">' + secs + '</span><span style="font-size:11px;color:' + textColor + ';opacity:0.7;text-transform:uppercase;">Secs</span></td>' +
        '</tr></table></td></tr></table>';
      }
    }
  }
});

console.log('Sale Countdown tool registered!');
