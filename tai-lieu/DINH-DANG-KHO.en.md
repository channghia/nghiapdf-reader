# NghiaPDF store format, version 1 (prototype)

[Tiếng Việt](DINH-DANG-KHO.md)

An ordinary PDF with one embedded JSON file named `nghiapdf-kho.json` (PDF EmbeddedFiles, `/AFRelationship /Data`, also listed in `/AF`). It is not locked. Other apps show the pages and links; some show the store as an attachment.

Table and field names are in Vietnamese without accents. Keep them exactly as written, so that every file opens in the same viewer. This page explains each one; if the two versions ever differ, the Vietnamese one holds.

Coordinates are PDF points (1/72 inch) from the bottom-left corner. A box `o` is `[x0, y0, x1, y1]`. Distances along a wall (`tu`, `den`, `s`) are in millimetres.

## Words used

| Word | Meaning |
|---|---|
| `kho` | the store |
| `tam` | panel |
| shitaji (下地) | the supporting parts behind a panel |
| aiban (合番) | the mark that identifies a panel or a shitaji on a drawing |
| shosai (詳細) | detail drawing |
| `mat_bang`, `mat_cat` | plan, section |
| `trang`, `o` | page number, box on that page |
| `ten`, `doc`, `ghi_chu` | name, what is written there, note |
| `tu`, `den` | from, to |
| `co`, `thieu`, `mau_thuan` | present, missing, contradictory |

## Tables

A `?` marks an optional field.

| Table | Fields | Meaning |
|---|---|---|
| (root) | `dinh_dang`="nghiapdf-kho", `phien_ban`=1, `cong_trinh` | format name, version, project; one store per project |
| `cau_truc` | `ten`="NghiaPDF", `tac_gia`="Chân Nghĩa" | credit for the structure, **required**. If it is missing or changed the viewer still opens the file but says the credit is missing |
| `trang` | `so, ten, loai, rong, cao, van` | page number, name, kind, width, height. `van` is the page fingerprint, used to notice that a page has changed |
| `tuyen` | `id, trang, dai, diem[{s,x,y}], be_ngoai, be_trong` | the outer face of a wall on the plan: its length, its points, and how far the highlight reaches outward and inward. The outside of the building is on the right of the direction of travel |
| `mat_cat` | `id, ten, trang, o, ky_hieu[{trang,o}], chi_tiet[{ten,trang,o}]?` | a section drawing, its section marks on the plan, and its enlarged details |
| `vung` | `id, tuyen, tu, den, mat_cat, nguon{trang,o,doc}` | a stretch of wall that one section applies to, and where the drawing says so |
| `doi_tuong` | `id, loai` (`tam`, `shitaji`)`, aiban[{trang,o,mat_cat?}], o?, ten?` | an object: a panel or a shitaji |
| `vi_tri` | `doi_tuong, kieu` + (`chinh_xac`: `tuyen, tu, den`) or (`vung_chua`: `vung`); a panel may add `o`, `aiban` (boxes on the page) | where an object is, one row per place, on as many pages as needed. A panel has an exact position (`chinh_xac`); a shitaji only has a containing region (`vung_chua`) |
| `dan_chung` | `id, ten, trang_thai` (`co`, `thieu`, `mau_thuan`)`, mat_cat?, ghi_chu?` | a piece of evidence and its state; each is recorded once |
| `nguon` | `dan_chung, trang, o, doc` | where that evidence is read on the drawing. A contradiction has two rows or more |
| `noi` | `doi_tuong, dan_chung, muc` | many-to-many links between objects and evidence. `muc` is the item number: 1 to 10 for a panel, S1 and S2 for a shitaji (listed below) |
| `ket_qua` | `doi_tuong, trang, o, mat_chinh?` | the result sheet of each object, one row per object per page. `o` is that object's part of the page. `mat_chinh` is the box of the panel's front view, coloured by which section governs which part |
| `chi_tieu` | `id, doi_tuong, ten, gia_tri, trang, o, dua_tren[dan_chung], chi_vao?, so_cho?, kiem?, ghi_chu?` | each number on a result sheet, its value, and the evidence it rests on (`dua_tren`). `chi_vao` points at one exact spot: `DC-12.2` is the second `nguon` row of DC-12. `so_cho` is the quantity stated on the result sheet, compared with the number of places counted. `kiem` is the result of comparing the number with the drawing: `dung` (correct), `lech` (mismatch) or `chua` (not checked). `ghi_chu` is one sentence about that number, such as which sheet it was compared with and by how much it differs; it appears on hover (`x_ghi_chu` in older files is still read) |
| `bo_cuc` | `cua_so[{vai, ten, trang[]}], mui_ten[{tu, den, hai_chieu?}]` | the layout: which panes exist, their names and pages. `vai` is one of `ket_qua`, `mat_cat`, `mat_bang`, `chi_tiet`. `mui_ten` records how panes relate; the viewer does not draw arrows |
| `ket_luan` | `doi_tuong, noi_dung, dua_tren[dan_chung]` | conclusion: the best explanation that accounts for all the stated facts |
| `hanh_dong` | `doi_tuong, loai` (`ve` draw, `kiem` check, `hoi` ask, `ap` apply)`, noi_dung` | decision: applying that explanation to the work at hand. The viewer labels it "Decision" ("Quyết định"); the table keeps its old name so that older files still open |

| `dich`? | `en: {original text: English text}` | translations of the text in `ten`, `doc`, `ghi_chu`, `noi_dung`. The original stays in its own table; a text with no entry here is shown as it is. Evidence is still checked against the drawing, not against the translation |

### Item numbers (`muc`)

| Panel | |
|---|---|
| 1 | position on the plan |
| 2 | section |
| 3 | shosai |
| 4 | dimensions |
| 5 | what it is fixed to |
| 6 | which shitaji holds it |
| 7 | adjoining parts |
| 8 | gaps and relations |
| 9 | material and thickness |
| 10 | surface treatment |

| Shitaji | |
|---|---|
| S1 | aiban on the section |
| S2 | specification (下地材) |

## Not stored: the viewer works these out

- Missing (a stretch with no section), contradictory (a stretch with two or more), surplus (a section tied to no stretch).
- A panel's items 2, 4, 5, 6 and 8 become missing when the panel lies on a stretch with no section, and contradictory on a stretch with conflicting ones.
- An object in several places: each place has its own section. If one place lacks a section, only that place is uncertain; the result sheet still stands on the others. If every place lacks one, the whole panel is uncertain.
- The quantity on the result sheet differs from the number of places counted on the plan.
- Which conclusions are uncertain, how many objects share a piece of evidence, and whether a shitaji's containing regions match its sections.
- Unexplained facts: evidence linked to an object, not marked missing, that no `ket_luan` or `chi_tieu` row rests on. The object's conclusion then does not stand yet.
- The fill of each number on the result sheet, and the count of each kind at the top of the Result pane:
  - **Red:** `kiem` is `lech`, or `so_cho` differs from the places counted, or the evidence is missing or contradictory. `kiem` = `dung` does not hide missing or contradictory evidence.
  - **Yellow, dashed outline:** `kiem` is `chua`, or holds an unknown value. Only the store can say this: missing evidence means uncertain (red), not unchecked.
  - **Green:** everything else, meaning the evidence is complete. Without `kiem`, the page does not claim that the number was compared with the drawing.
  - A number printed on the page but absent from `chi_tieu` is unknown to the page, so it is neither filled nor counted. List unchecked numbers in `chi_tieu` with `kiem` = `chua`.

Drawing files always use four panes: result; plan; section (断面 and 断面詳細, stored in `mat_cat.chi_tiet`); shosai (平面詳細, other details, materials, surfaces). If a file has no `bo_cuc`, pages are sorted by `trang.loai`.

## Two kinds of result page

Whoever makes the file must bring every result page to one of two kinds. One file may use both, on different pages.

1. **One page, several results:** each object on the page has a `ket_qua` row with the same `trang`, and `o` is its own part. Scrolling moves to the next object in list order; the page stays and the current object's part is lightly tinted.
2. **One result, several pages:** each page of the object has a `ket_qua` row, and no other object uses those pages. Scrolling goes through all its pages, then on to the next object.

One page per object fits both. When a file breaks the rule, the viewer says so at the top, but still shows the pages and scrolls through every one of them:

- a result page with no `ket_qua` row
- an object with numbers (`chi_tieu`) on a page but no `ket_qua` row there
- a page that mixes the two kinds: a result spanning several pages shares one of them with another object

## Page fingerprint

`bam(width x height | text on the page)`: the text comes from PDF.js `getTextContent`, is normalised with NFKC, has its whitespace removed, and is hashed with cyrb53 (`vanTrang` in `web/app.js`). It catches changes in text, page size and page order only. A line that changes while the text stays the same is not caught.

## Clean export

PDF.js `extractPages` rebuilds the file from its pages; the `/EmbeddedFiles` key is renamed and the file rebuilt once more so that the store data drops out entirely; the result is reopened to check the page count and that nothing is embedded. Any other attachments are removed too.

## Credit

A file that follows this format gives credit in three places. The tools in `tao-mau/` write all three:

1. On the first page, where a reader sees it: `Cấu trúc NghiaPDF, tác giả Chân Nghĩa` (NghiaPDF structure, by Chân Nghĩa). Keep the Vietnamese wording even in an English report, because that is the phrase people search for. You may add a translation next to it.
2. In the PDF's Keywords: the same phrase, and `nghiapdf-kho`.
3. In the store: the `cau_truc` table.

If you need fields of your own, start their names with `x_`, so that others can still read the shared part.

## Link to the viewer

The first page carries an ordinary link (`/URI`) to the NghiaPDF viewer, which works in any PDF reader. The address comes from `cau-hinh.json`. Add the link before computing the fingerprints, because its text belongs to the first page. The link is not in the store.

## Checks on opening

A store may come from a stranger, so the viewer checks it first. If a numeric field (`trang`, `o`, `tu`, `den` and so on) is not a number, it refuses the whole store and shows the file as a plain PDF. All text in the store is shown as text and never run as code.

## Rebuilding

The code is in `tao-mau/`. `lam.sh` runs the whole chain: draw the pages and write the raw store, `gan_link.py` adds the link and the credit line, `ghi_van.mjs` computes the fingerprints, `nhung.py` embeds the store, `dong_goi.mjs` builds the offline HTML. Tests are in `kiem-thu/`. PDF.js 6.5.438 (legacy build). Creating files uses reportlab and pypdf.

## Document files (not drawings): `loai: 'y'`

The viewer reads this kind, but no sample of it is included yet.

- `nhom[{ma, ten}]`: the parts that group the questions in the list.
- `doi_tuong[{id, loai: 'y', nhom, ten, aiban: [], o: {trang, o}}]`: each object is a question. There is no `mat_bang`, because the list already shows the questions. The viewer puts the conclusion on one side and two evidence panes on the other. `o` is optional and only used when the file has an overview page.
- `noi[].muc` = 1..n: the order of a question's evidence. Its state comes from `dan_chung.trang_thai`; `thieu` and `mau_thuan` are flagged as weak spots, with the reason in `ghi_chu`.
- `tuyen`, `vung`, `vi_tri` and `mat_cat` are left empty.
