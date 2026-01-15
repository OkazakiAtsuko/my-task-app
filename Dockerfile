FROM node:22-alpine

WORKDIR /app

# 依存関係をコピーしてインストール
COPY package*.json ./
RUN npm install

# 全ファイルをコピー
COPY . .

# Viteのデフォルトポートを開放
EXPOSE 5173

# 開発サーバーを起動（--hostオプションが必要）
CMD ["npm", "run", "dev", "--", "--host"]