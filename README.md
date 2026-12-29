# egeuzun.me

My personal site, built for the [Cloud Resume Challenge](https://cloudresumechallenge.dev/). The pages are plain HTML, CSS and JavaScript in Turkish and English. No server runs all the time and there is no build step.

Live: [egeuzun.me](https://egeuzun.me) · How it works: [egeuzun.me/bu-site](https://egeuzun.me/bu-site)

## Architecture

![Architecture: visitors open pages stored in S3 through CloudFront, the browser calls Lambda and DynamoDB for the visit counter, and GitHub Actions syncs files to S3](site/img/bu-site-en.png)

The numbers match the drawing.

1. **Opening a page.** The visitor connects over HTTPS. CloudFront answers from its cache or fetches the file from S3 in `eu-west-1`. A CloudFront Function applies the bot rules first.
2. **Visit counter.** When the home page opens, the browser calls a Lambda function URL directly. Lambda adds 1 to a single DynamoDB item with one atomic update and returns the new number.
3. **Publishing.** A push to `main` starts GitHub Actions, which syncs the files to S3. The CV is not kept in this repository; `scripts/upload_cv.sh` uploads it.

## Folders

| Path | Contents |
| --- | --- |
| `site/` | Pages, styles, scripts and images |
| `backend/lambda/` | Visit counter function |
| `infra/` | CloudFront Function with the bot rules |
| `diagrams/` | draw.io sources of the architecture drawing |
| `scripts/` | Upload scripts |
| `.github/workflows/` | Deployment |
