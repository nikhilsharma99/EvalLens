FROM node:24-bookworm-slim AS ui
WORKDIR /src
COPY package*.json ./
RUN npm ci
COPY *.jsx *.css *.mjs index.html ./
RUN npm run build
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --create-home lens && mkdir /data && chown lens /data
COPY *.py *.md ./
COPY --from=ui /src/dist dist
ENV DB=/data/lens.db
USER lens
CMD ["python","-m","uvicorn","app:app","--host","0.0.0.0","--port","8060","--no-access-log"]
