# NghiaPDF reader (prototype)

[Tiếng Việt](README.md)

A PDF that carries its own evidence, and a web page that lets you check any number in it with one click.

![Clicking the gap of panel P-06 lights up its proof on the section and the plan](tai-lieu/anh/bam-mot-con-so.png)

*Clicking "左120／右100" on the result sheet lights up section B and the point on the plan where the section changes. The picture was drawn by the viewer's own code and assembled from its four panes; it is not a browser screenshot. The building is made up.*

## The problem

AI produces drawings and documents faster than people can check them. To trust one number, a reviewer has to flip between plan, sections and details to find where it was stated. The thicker the document, the more flipping, and the easier it is to just believe it.

## The approach

**Evidence → Conclusion → Decision.**

- **Evidence:** a specific place on a page, and what it says.
- **Conclusion:** the best explanation that accounts for all the stated facts.
- **Decision:** applying that explanation to the work at hand.

These links live in an **evidence store**, a JSON file embedded in the PDF itself. Any PDF reader opens the file as usual. In this viewer you also get:

- **Four linked panes:** result, plan, section, detail (shosai, 詳細). Pick a panel or click a number and all four go to the right place. Clicking another panel in an evidence pane leaves the result where it is; the "Open this panel" button switches to it.
- **Scrolling in the result pane:** steps through the objects in list order. When one page holds several results, the page stays and only the object changes; when one result spans several pages, you go through its pages first. If a file follows neither pattern, the page names the pages that need fixing.
- **Links already in the PDF:** clicking an internal link (a table of contents, a "p.19") opens the target page in the pane it belongs to, with a "Back" button. The selected panel does not change. Links to websites do not open from this page yet.
- **Weak spots flagged:** places with no section, places with two conflicting sections, sections tied to nothing, and facts that no conclusion explains. Plain code computes these from the store; no AI guesses at them.
- **A warning when the drawing changed:** the store keeps a fingerprint of each page's text.
- **Clean export:** a copy of the PDF without the store.

![Panel P-08 is covered by two sections that disagree, so the numbers that depend on them are outlined in red](tai-lieu/anh/mau-thuan.png)

Store format: [tai-lieu/DINH-DANG-KHO.en.md](tai-lieu/DINH-DANG-KHO.en.md)

## Try it

**Video guide:** [two and a half minutes, Vietnamese and English captions](https://channghia.github.io/nghiapdf-reader/tai-lieu/video/huong-dan-dung.mp4)

**On the web:** open https://channghia.github.io/nghiapdf-reader/web/?lang=en

**Offline:** download [tai-ve/NghiaPDF-doc-hieu-ban-mau.html](tai-ve/NghiaPDF-doc-hieu-ban-mau.html) and open it in a browser. It contains three sample drawings and needs no install and no network.

**From source:** Python 3 only, no packages.

```bash
python3 -m http.server -d web 8000
```

Then open http://localhost:8000. Press "Open a PDF" or drop a file on the page.

The **VI / EN** buttons at the top switch the language. `?lang=en` in the address opens the page in English.

Files are read on your own machine. The page uploads nothing.

## The link inside the PDF

The first page of each PDF carries a link that opens this viewer. It works in any PDF reader.

The samples point to https://channghia.github.io/nghiapdf-reader/web/. If you host the viewer elsewhere, change `dia_chi_trang` in [cau-hinh.json](cau-hinh.json) and rebuild (see below).

The viewer is static files only, so it runs on GitHub Pages: Settings → Pages → "Deploy from a branch", branch `main`, folder `/ (root)`.

- **PDF on your disk:** the link can only open the viewer; you then drop the file in. Browsers do not let a web page read local files by itself.
- **PDF hosted online:** the link can open the file directly, as `.../web/?tep=FILE-ADDRESS`. Create it with `python3 tao-mau/gan_link.py in.pdf out.pdf --tep https://...`, before the store is embedded (`tao-mau/lam.sh` shows the order of steps). Anyone with the link can see the file, so keep confidential drawings off it.

How `?tep=` is handled:

- A file on the viewer's own site opens at once. For any other site the page names the host and downloads only after the reader agrees.
- https only, 200 MB at most, no cookies or credentials sent.
- The other host must allow cross-origin reads (CORS). If it does not, the page says so and the reader can drop the file in.

## Reuse and credit

You may use, change and share this, commercially too, on two terms:

- **Redistributing the code or these documents:** keep `LICENSE` and [NOTICE](NOTICE), and say which files you changed. The licence requires this.
- **Reports made with this structure:** put `Cấu trúc NghiaPDF, tác giả Chân Nghĩa` (NghiaPDF structure, by Chân Nghĩa) on the first page. This is a convention of the format. The tools here write it on the first page, in the file's keywords and in the store, and the viewer says so when a file lacks it.

Please use the [store format](tai-lieu/DINH-DANG-KHO.en.md) as it is rather than renaming fields, so that anyone's report opens in the same viewer and reads the same way.

**Finding reports in this structure:** search for the exact phrase `"Cấu trúc NghiaPDF"`, on the web or in your own folders.

## Rebuild and test

Needs Node 22+, Python 3, and the fonts IPA Gothic and DejaVu Sans. If the fonts live elsewhere, set `PHONG_J` and `PHONG_V` to the .ttf files.

```bash
npm install
python3 -m pip install -r requirements.txt
npm run dung    # rebuild the three sample PDFs and the offline HTML
npm test        # about a minute
```

| Folder | Contents |
|---|---|
| `web/` | the viewer: `index.html`, `app.js`, PDF.js, three samples |
| `tao-mau/` | sample generator, link stamping, store embedding |
| `kiem-thu/` | tests |
| `tai-ve/` | single-file offline build |
| `tai-lieu/` | store format, pictures |

## Current limits

- **Only tried on sample drawings.** All three buildings are made up and drawn by code. It has not been tried on a real drawing set.
- **Someone, or an AI, has to write the store first.** The viewer shows and checks the links; it does not read drawings to create them. It cannot tell when a piece of evidence was recorded wrongly.
- **Tests run in a fake browser under Node.** There are no automated tests on real Chrome or Safari yet.
- **Fingerprints cover text, page size and page order only.** A changed line with unchanged text is not caught.
- **Some PDFs may display incompletely:** scans compressed with JBIG2 or JPEG 2000, and fonts that are not embedded, because those parts of PDF.js are not included here.
- **Text carried by a file is in English only if the file includes a translation.** The three samples do. Otherwise names, evidence and conclusions appear in their original language. The drawings on the PDF pages do not change.

## Where the idea came from

Having to flip between plan, sections and details to check drawings, Chân Nghĩa arrived at this approach independently: viewing several logically related pages at the same time. Only afterwards did the author learn that this direction had already been researched, under the name "coordinated multiple views".

- **Already existed:** linked multiple views (North and Shneiderman, 2000), and embedding data in a PDF (Factur-X / ZUGFeRD invoices).
- **The author's part:** linking evidence, conclusion and decision into one store inside the PDF file; choosing the starting pane by the object, panels from the plan, shitaji from the section; the rules for flagging what is missed, contradictory or surplus.
- **Not done yet:** no measurement of how much faster or less error-prone checking becomes with this approach.

The code was written by AI tools to the author's instructions.

- C. North, B. Shneiderman (2000), [Snap-together visualization: can users construct and operate coordinated visualizations?](https://www.cs.umd.edu/users/ben/papers/North2000Snapa.pdf), International Journal of Human-Computer Studies 53, 715–739.
- M. Q. Wang Baldonado, A. Woodruff, A. Kuchinsky (2000), [Guidelines for Using Multiple Views in Information Visualization](https://courses.ischool.berkeley.edu/i247/f05/readings/Baldonado_MultipleViews_AVI00.pdf), AVI 2000.
- Embedding structured data in a PDF is established too, for example in [Factur-X / ZUGFeRD](https://fnfe-mpe.org/factur-x/factur-x_en/) e-invoices: PDF for people, XML for machines.

## Licence

NghiaPDF's own part: [Apache-2.0](LICENSE), with [NOTICE](NOTICE). Third-party parts, including Mozilla's PDF.js (Apache-2.0) and the embedded fonts, keep their own licences: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
