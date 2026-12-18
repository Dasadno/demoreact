import { Fragment, useState, useRef, useEffect } from 'react';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';
import { days, colors, emptyDays, repeating } from './tasks';
import { ColorBar } from './Card';

function DateInput({ date, setDate, disabled }) {
  const ref = useRef(null);
  const [initial] = useState(date);
  useEffect(() => {
    const picker = flatpickr(ref.current, {
      dateFormat: 'j F',
      defaultDate: initial ? new Date(initial) : undefined,
      onChange: ([day]) => setDate(day?.toISOString() ?? null),
    });
    return () => picker.destroy();
  }, [initial, setDate]);
  return (
    <fieldset className="card__date-deadline">
      <label className="card__input-deadline-wrap">
        <input
          aria-label="Due date"
          className="card__date"
          type="text"
          name="date"
          disabled={disabled}
          ref={ref}
        />
      </label>
    </fieldset>
  );
}

export default function Editor({ task, onSave, onDelete, busy, failed }) {
  const [text, setText] = useState(task.description);
  const [color, setColor] = useState(task.color);
  const [date, setDate] = useState(task.due_date);
  const [week, setWeek] = useState(task.repeating_days);
  const [mode, setMode] = useState(
    task.due_date ? 'date' : repeating(task) ? 'repeat' : '',
  );
  const invalid =
    !text.trim() ||
    (mode === 'date' && !date) ||
    (mode === 'repeat' && !Object.values(week).some(Boolean));
  function submit(event) {
    event.preventDefault();
    if (!invalid && !busy)
      onSave({
        description: text,
        color,
        due_date: mode === 'date' ? date : null,
        repeating_days: mode === 'repeat' ? week : emptyDays,
      });
  }
  function toggle(name) {
    return (
      <button
        type="button"
        className={
          name === 'date' ? 'card__date-deadline-toggle' : 'card__repeat-toggle'
        }
        disabled={!!busy}
        onClick={() => setMode(mode === name ? '' : name)}
      >
        {name}:{' '}
        <span className={'card__' + name + '-status'}>
          {mode === name ? 'yes' : 'no'}
        </span>
      </button>
    );
  }
  return (
    <article
      className={
        'card card--edit card--' +
        color +
        (mode === 'repeat' ? ' card--repeat' : '') +
        (failed ? ' shake' : '')
      }
    >
      <form className="card__form" onSubmit={submit}>
        <div className="card__inner">
          <ColorBar />
          <div className="card__textarea-wrap">
            <label>
              <textarea
                autoFocus
                aria-label="Task description"
                className="card__text"
                name="text"
                maxLength={255}
                required
                placeholder="Start typing your text here..."
                value={text}
                disabled={!!busy}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
          </div>
          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                {toggle('date')}
                {mode === 'date' && (
                  <DateInput date={date} setDate={setDate} disabled={!!busy} />
                )}
                {toggle('repeat')}
                {mode === 'repeat' && (
                  <fieldset className="card__repeat-days">
                    <div className="card__repeat-days-inner">
                      {days.map((day) => (
                        <Fragment key={day}>
                          <input
                            type="checkbox"
                            className="visually-hidden card__repeat-day-input"
                            name="repeat"
                            value={day}
                            id={'repeat-' + day}
                            disabled={!!busy}
                            checked={week[day]}
                            onChange={(e) =>
                              setWeek({ ...week, [day]: e.target.checked })
                            }
                          />
                          <label
                            className="card__repeat-day"
                            htmlFor={'repeat-' + day}
                          >
                            {day}
                          </label>
                        </Fragment>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
            </div>
            <div className="card__colors-inner">
              <h3 className="card__colors-title">Color</h3>
              <div className="card__colors-wrap">
                {colors.map((c) => (
                  <Fragment key={c}>
                    <input
                      type="radio"
                      className={
                        'card__color-input card__color-input--' +
                        c +
                        ' visually-hidden'
                      }
                      value={c}
                      id={'color-' + c}
                      name="color"
                      checked={color === c}
                      disabled={!!busy}
                      onChange={() => setColor(c)}
                    />
                    <label
                      htmlFor={'color-' + c}
                      className={'card__color card__color--' + c}
                    >
                      {c}
                    </label>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
          <div className="card__status-btns">
            <button
              className="card__save"
              type="submit"
              disabled={invalid || !!busy}
            >
              {busy === 'save' ? 'saving...' : 'save'}
            </button>
            <button
              className="card__delete"
              type="button"
              disabled={!!busy}
              onClick={onDelete}
            >
              {busy === 'delete' ? 'deleting...' : 'delete'}
            </button>
          </div>
        </div>
      </form>
    </article>
  );
}
