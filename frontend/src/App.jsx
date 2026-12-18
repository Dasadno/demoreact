import { Fragment, useEffect, useState } from 'react';
import { api } from './api';
import { groups, order, blank, messages } from './tasks';
import Card from './Card';
import Editor from './Editor';

const step = 8;
const sorts = {
  default: 'SORT BY DEFAULT',
  'date-up': 'SORT BY DATE up',
  'date-down': 'SORT BY DATE down',
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('default');
  const [limit, setLimit] = useState(step);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState('');
  const [failed, setFailed] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .list(controller.signal)
      .then((items) => {
        setTasks(items);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [attempt]);

  function close() {
    setEditing(null);
    setFailed(null);
  }
  useEffect(() => {
    if (!editing || busy) return;
    function escape(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [editing, busy]);

  const lists = groups(tasks);
  const shown = order(lists[filter], sort);
  function reset(group, ordering = 'default') {
    close();
    setFilter(group);
    setSort(ordering);
    setLimit(step);
  }

  async function change(action, id, values) {
    if (busy) return;
    setBusy(action);
    setFailed(null);
    try {
      if (action === 'delete') {
        await api.remove(id);
        setTasks((list) => list.filter((t) => t.id !== id));
      } else if (id === 'new') {
        const created = await api.create({ ...blank, ...values });
        setTasks((list) => [created, ...list]);
      } else {
        const updated = await api.update(id, values);
        setTasks((list) => list.map((t) => (t.id === id ? updated : t)));
      }
      if (action !== 'toggle') close();
    } catch {
      setFailed(id);
    } finally {
      setBusy('');
    }
  }
  function editor(task, id) {
    return (
      <Editor
        key={id}
        task={task}
        busy={busy}
        failed={failed === id}
        onSave={(data) => change('save', id, data)}
        onDelete={() => (id === 'new' ? close() : change('delete', id))}
      />
    );
  }
  return (
    <main className="main" inert={!!busy} aria-busy={!!busy}>
      <section className="main__control control container">
        <h1 className="control__title">TASKMANAGER</h1>
        {status === 'ready' && (
          <button
            className="control__button"
            disabled={editing === 'new'}
            onClick={() => {
              reset('all');
              setEditing('new');
            }}
          >
            + ADD NEW TASK
          </button>
        )}
      </section>
      <section className="main__filter filter container">
        {Object.entries(lists).map(([name, list]) => (
          <Fragment key={name}>
            <input
              type="radio"
              name="filter"
              className="filter__input visually-hidden"
              id={'filter__' + name}
              value={name}
              checked={filter === name}
              disabled={!list.length}
              onChange={() => reset(name)}
            />
            <label className="filter__label" htmlFor={'filter__' + name}>
              {name}{' '}
              <span className={'filter__' + name + '-count'}>
                {list.length}
              </span>
            </label>
          </Fragment>
        ))}
      </section>
      <section className="board container">
        {status === 'loading' && <p className="board__no-tasks">Loading...</p>}
        {status === 'error' && (
          <p className="board__no-tasks" role="alert">
            Cannot load tasks.{' '}
            <button
              onClick={() => {
                setStatus('loading');
                setAttempt(attempt + 1);
              }}
            >
              Retry
            </button>
          </p>
        )}
        {failed && (
          <p role="alert">Could not save changes. Please try again.</p>
        )}
        {status === 'ready' && (
          <>
            {shown.length > 0 && (
              <div className="board__sort-list">
                {Object.entries(sorts).map(([type, title]) => (
                  <a
                    key={type}
                    href="#"
                    data-sort-type={type}
                    className={
                      'board__sort-item' +
                      (sort === type ? ' board__sort-item--active' : '')
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (type !== sort) reset(filter, type);
                    }}
                  >
                    {title}
                  </a>
                ))}
              </div>
            )}
            {!shown.length && editing !== 'new' ? (
              <p className="board__no-tasks">{messages[filter]}</p>
            ) : (
              <div className="board__tasks">
                {editing === 'new' && editor(blank, 'new')}
                {shown.slice(0, limit).map((task) =>
                  editing === task.id ? (
                    editor(task, task.id)
                  ) : (
                    <Card
                      key={task.id}
                      task={task}
                      failed={failed === task.id}
                      onEdit={() => {
                        setEditing(task.id);
                        setFailed(null);
                      }}
                      onToggle={(item, field) =>
                        change('toggle', item.id, { [field]: !item[field] })
                      }
                    />
                  ),
                )}
              </div>
            )}
            {shown.length > limit && (
              <button
                className="load-more"
                onClick={() => setLimit(limit + step)}
              >
                load more
              </button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
