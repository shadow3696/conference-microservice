# micro_service

## RUN
### first install package
### run this script in root project

cd ./conference | npm i
cd ./feedback-service | npm i
cd ./service-registry | npm i
cd ./speakers-service | npm i

## after install

### needed to first run registry ON port 3000
cd ./service-registry | npm run start

### next item to run services ON random port
cd ./feedback-service | npm run start
cd ./speakers-service | npm run start

### and last run conference ON port 3080
cd ./conference | npm run start
