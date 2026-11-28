## 1. Download and Install
- [Meinberg NTP official download page (click to open)](https://www.meinbergglobal.com/english/sw/ntp.htm)

- [NetTime official download page (click to open)](https://timesynctool.com/)

## 2. Requirements

Meinberg NTP serves as the primary time server

## 3. Procedure on the Primary Time Server:

### 3.1 Install the Meinberg NTP time server synchronization tool

### 3.2 Set the time source server addresses and check the required options
```cmd
ntp.aliyun.com,ntp.ntsc.ac.cn
```
Check Use fast initial sync mode (iburst)
Check Add local clock as a last resort reference → Next to complete the installation

### 3.3 Configure the `ntp.conf` file in the installation directory (it opens automatically when installation finishes)
Just copy and paste the following content to replace the default file, but note that driftfile must be changed to match the actual file location

```cmd
# Copy and paste the following content directly, replacing the default file
server ntp.aliyun.com iburst minpoll 6 maxpoll 8
server ntp.ntsc.ac.cn iburst minpoll 6 maxpoll 8

server 127.127.1.0
fudge 127.127.1.0 stratum 12

# Copy the location from the default file here and replace it
driftfile "D:\DeskApp\NTP\etc\ntp.drift

restrict default noquery nopeer nomodify notrap
restrict -6 default noquery nopeer nomodify notrap

restrict 127.0.0.1
restrict -6 ::1

#Allow access from the same LAN subnet, with both computers on the same router
restrict 192.168.0.0 mask 255.255.0.0 nomodify notrap

```

### 3.4 Configure the firewall to allow inbound access to UDP port 123 on the internal network
- Press `Win+R` to open the Run window, enter the `wf.msc` command, and click OK.

- In the advanced security settings, select "Inbound Rules" on the left and "New Rule" on the right.

- Port → UDP, enter `123` for Specific local ports → Allow the connection → All profiles → Name `NTP‑UDP123`, then finish.

- When the steps above are done, test the following commands on this machine: press `Win+R`, open the Run window, and execute the `cmd` command.
  ```java
  # Output from this command is all you need
  netstat -ano | findstr 123
  ```

  ```java
  # This command should show a valid time source marked with * as the selected one, meaning the service is running normally
  ntpq -p
  ```

- Run the following command in `cmd` to view the local IP address, and write the IP down for clients to use when synchronizing time

  ```
  ipconfig
  ```

## 4. Client Steps

### 4.1 Use ping to check whether the primary server IP is reachable

```
# Replace with your actual IP
ping 192.168.1.52
```
### 4.2 Install the NetTime time synchronization tool on the client (remember the installation location)

  You can remotely access the client from the primary server computer (step 3) and install NetTime there

### 4.3 Configure the primary server IP and synchronize time

- Keep one time service address and change it to the specific primary server IP (for example): `192.168.1.52`
- Leave the two checkboxes in the window unchecked, keep the other settings at their defaults, then click OK to return to the main page and click ` “Update Now” ` at the bottom left to update.
  If the status shows `Good`, the synchronization connection succeeded; then click `Close` at the bottom right to close it.

### 4.4 Set it to run automatically at startup (important, do not skip)
- First find the root directory where you just installed the NetTime tool (default location: C:\Program Files (x86)\NetTime\xxx), right-click the exe program, create a shortcut, and place it on the desktop (there are two exe programs; it is recommended to create shortcuts for both)

- Press `Win + R` to open the Run window

- Enter `shell:startup` to open the Startup folder

- Cut the two synchronization program shortcuts from the desktop and paste them into this "Startup" folder
