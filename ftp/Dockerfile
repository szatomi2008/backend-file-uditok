FROM alpine:3

RUN apk add --no-cache vsftpd \
    && adduser -D tester \
    && echo "tester:password" | chpasswd

COPY ftp/vsftpd.conf /etc/vsftpd/vsftpd.conf
COPY --chown=tester:tester uditok.txt /home/tester/uditok.txt

CMD ["vsftpd", "/etc/vsftpd/vsftpd.conf"]
