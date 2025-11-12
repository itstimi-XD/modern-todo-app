#!/bin/bash

# 수동 레포지토리 설정 스크립트
# GitHub에서 레포지토리를 먼저 생성한 후 실행하세요

set -e

echo "📦 새 레포지토리 설정 스크립트"
echo "================================"
echo ""
echo "⚠️  먼저 GitHub에서 레포지토리를 생성해주세요:"
echo "   https://github.com/new"
echo ""
read -p "레포지토리 이름을 입력하세요: " REPO_NAME
read -p "GitHub 사용자명을 입력하세요 (기본: itstimi-XD): " GITHUB_USER
GITHUB_USER=${GITHUB_USER:-itstimi-XD}

CURRENT_BRANCH=$(git branch --show-current)

echo ""
echo "설정 정보:"
echo "  레포지토리: $REPO_NAME"
echo "  사용자: $GITHUB_USER"
echo "  브랜치: $CURRENT_BRANCH"
echo ""

read -p "계속하시겠습니까? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "취소되었습니다."
    exit 1
fi

# 새 원격 레포지토리 추가
echo ""
echo "🔗 원격 레포지토리를 추가합니다..."
git remote remove new-origin 2>/dev/null || true
git remote add new-origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"

# 현재 브랜치 푸시
echo ""
echo "📤 현재 브랜치를 푸시합니다..."
git push -u new-origin "$CURRENT_BRANCH"

# 브랜치 이름 변경 옵션
echo ""
read -p "브랜치 이름을 'main'으로 변경하시겠습니까? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git branch -m "$CURRENT_BRANCH" main
    git push -u new-origin main
    git push new-origin --delete "$CURRENT_BRANCH" 2>/dev/null || true
    echo "✅ 브랜치 이름을 'main'으로 변경했습니다."
fi

echo ""
echo "✅ 완료!"
echo "새 레포지토리 URL: https://github.com/$GITHUB_USER/$REPO_NAME"
echo ""
echo "다음 단계:"
echo "1. GitHub에서 기본 브랜치를 'main'으로 설정하세요"
echo "2. README.md를 확인하고 필요시 업데이트하세요"
echo "3. Topics와 설명을 추가하세요"
