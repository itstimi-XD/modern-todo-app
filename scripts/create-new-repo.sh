#!/bin/bash

# 새 레포지토리 생성 및 푸시 스크립트
# 사용법: ./scripts/create-new-repo.sh [레포지토리 이름]

set -e

REPO_NAME=${1:-"modern-todo-app"}
GITHUB_USER="itstimi-XD"
CURRENT_BRANCH=$(git branch --show-current)

echo "🚀 새 레포지토리 생성 스크립트"
echo "================================"
echo "레포지토리 이름: $REPO_NAME"
echo "GitHub 사용자: $GITHUB_USER"
echo "현재 브랜치: $CURRENT_BRANCH"
echo ""

# GitHub CLI가 설치되어 있는지 확인
if command -v gh &> /dev/null; then
    echo "✅ GitHub CLI가 설치되어 있습니다."
    
    # GitHub에 로그인 확인
    if gh auth status &> /dev/null; then
        echo "✅ GitHub에 로그인되어 있습니다."
        
        # 새 레포지토리 생성
        echo ""
        echo "📦 새 레포지토리를 생성합니다..."
        gh repo create "$REPO_NAME" \
            --public \
            --description "✨ Modern Todo App - 웹, 모바일(React Native), iOS 네이티브를 지원하는 풀스택 Todo 관리 앱" \
            --homepage "https://github.com/$GITHUB_USER/$REPO_NAME" \
            --source=. \
            --remote=new-origin \
            --push || {
                echo "⚠️  레포지토리가 이미 존재하거나 생성에 실패했습니다."
                echo "기존 레포지토리를 사용하거나 수동으로 생성해주세요."
            }
        
        # 원격 레포지토리 추가
        echo ""
        echo "🔗 원격 레포지토리를 설정합니다..."
        git remote remove new-origin 2>/dev/null || true
        git remote add new-origin "https://github.com/$GITHUB_USER/$REPO_NAME.git"
        
        # 현재 브랜치를 새 레포로 푸시
        echo ""
        echo "📤 현재 브랜치를 새 레포지토리로 푸시합니다..."
        git push -u new-origin "$CURRENT_BRANCH"
        
        # main 브랜치로 이름 변경 (선택사항)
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
        
    else
        echo "❌ GitHub에 로그인되어 있지 않습니다."
        echo "다음 명령어로 로그인하세요: gh auth login"
        exit 1
    fi
else
    echo "⚠️  GitHub CLI가 설치되어 있지 않습니다."
    echo ""
    echo "수동으로 레포지토리를 생성하려면:"
    echo "1. https://github.com/new 에서 새 레포지토리 생성"
    echo "2. 다음 명령어 실행:"
    echo ""
    echo "   git remote add new-origin https://github.com/$GITHUB_USER/$REPO_NAME.git"
    echo "   git push -u new-origin $CURRENT_BRANCH"
    echo ""
    echo "또는 GitHub CLI 설치:"
    echo "   brew install gh  # macOS"
    echo "   # 또는 https://cli.github.com/ 참고"
fi
