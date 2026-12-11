# Campus media licensing

Admissions facts still come from official institutional and ranking sources. The campus photo workflow uses separate media evidence. For an official press image, record its exact source page, terms URL, credited author, and a short paraphrase of the reuse permission. Commons candidates are retrieved through the MediaWiki Imageinfo API and require an exact file page, author, title, and one of the allowed open licenses. User uploads use the same review queue.

The collector rejects non-free, NC, ND, fair-use, unlicensed, and undersized files. Filename filters and near-duplicate detection pre-screen the candidates. A reviewer checks the actual campus subject and whether anyone is identifiable in a close-up. The reviewed batch is listed in `data/campus-media-reviewed.json`. Existing approvals and takedowns survive a re-import.

The importer stores candidates in `UniversityMedia` and the encoded files under `media/campus`. Each managed photo has AVIF and WebP variants at 480, 960, and 1600 pixels, a 24 px blur placeholder, and a 480 px transfer budget of 20 kB. The encoder strips embedded metadata. Include `media/campus` with the app output when deploying. The public handlers check approval for managed variants and legacy files under `public/media/universities`. Admin previews require a session, and a takedown invalidates the public asset and catalog caches. An offline device can show a previously cached photo until it reconnects.

Credits show the title and exact source link, author, and linked license. CC BY-SA images and any adapted versions that require share-alike retain the original license, separate from the application’s source code. Responsive versions are resized and may be cropped in their displayed frame.

Run `npm run media:fetch` to collect and import candidates, or `npm run media:fetch -- lse` to target a university. A later run resumes from the saved manifests. `npm run media:report` writes the approval, pending, missing, and license counts to [MEDIA_REPORT.md](MEDIA_REPORT.md).

See [MediaWiki Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo) and [Commons reuse guidance](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia).
