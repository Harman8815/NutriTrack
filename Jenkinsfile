
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Repository Validation') {
            steps {
                sh '''
                    set -eu

                    echo "Checking backend structure..."
                    test -f apps/api/manage.py
                    test -f apps/api/requirements.txt

                    echo "Checking frontend structure..."
                    test -f apps/web/package.json
                    test -f apps/web/package-lock.json

                    echo "Commit: $(git rev-parse --short HEAD)"
                    echo "Branch: $(git branch --show-current)"

                    echo "Repository validation passed."
                '''
            }
        }
    }
}
