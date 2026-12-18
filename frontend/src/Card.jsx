import dayjs from 'dayjs';
import { overdue, repeating } from './tasks';

export function ColorBar() {
  return (
    <div className="card__color-bar">
      <svg className="card__color-bar-wave" width="100%" height="10">
        <use href="#wave" />
      </svg>
    </div>
  );
}

export default function Card({ task, onEdit, onToggle, failed }) {
  return (
    <article
      className={[
        'card',
        'card--' + task.color,
        overdue(task) && 'card--deadline',
        repeating(task) && 'card--repeat',
        failed && 'shake',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="card__form">
        <div className="card__inner">
          <div className="card__control">
            <button className="card__btn card__btn--edit" onClick={onEdit}>
              edit
            </button>
            {['archive', 'favorites'].map((label) => {
              const field = label === 'archive' ? 'is_archived' : 'is_favorite';
              return (
                <button
                  key={field}
                  aria-pressed={task[field]}
                  className={
                    'card__btn card__btn--' +
                    label +
                    (task[field] ? ' card__btn--disabled' : '')
                  }
                  onClick={() => onToggle(task, field)}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <ColorBar />
          <div className="card__textarea-wrap">
            <p className="card__text">{task.description}</p>
          </div>
          <div className="card__settings">
            <div className="card__details">
              <div className="card__dates">
                <div className="card__date-deadline">
                  <p className="card__input-deadline-wrap">
                    <span className="card__date">
                      {task.due_date
                        ? dayjs(task.due_date).format('D MMMM')
                        : ''}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
