import { EditorDemo, EditorTyping } from './EditorDemo';

/** "Make changes. Anytime.": the site's own editor, built in front of the visitor. Styles: cms.css. */
export function ContentSection() {
  return (
    <section className="section cms-section rule-top" id="editor" aria-labelledby="cms-title">
      <div className="wrap">
        <div className="cms-head">
          <h2 id="cms-title" className="display h2 cms-title">
            {/* "Make changes" sits in a picked text box, like a heading being edited. The
                real words stay in place while a copy types itself out on top
                (EditorTyping), so the heading never changes size and screen readers get
                it whole. Then "Anytime." lands: on its own line on phones, beside it on a desktop. */}
            <span className="cms-hbox">
              <span className="cms-hreal">Make changes</span>
              <span className="cms-caret" aria-hidden="true" />
              <EditorTyping text="Make changes" />
              <span className="cms-hsel" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </span>{' '}
            <span className="cms-land">Anytime.</span>
          </h2>
          <p className="lede cms-lede">Your own editor, free for life. No monthly or recurring fees.</p>
        </div>

        <EditorDemo />
      </div>
    </section>
  );
}
