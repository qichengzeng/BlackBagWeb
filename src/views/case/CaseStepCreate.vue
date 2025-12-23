<template>
	<el-dialog v-model="runTimesVisible" title="执行用例" width="400">
	    <el-form :model="caseForm" label-position='left'>
			<el-form-item label="执行环境" label-width="100">
				<el-select v-model="caseRunForm.env_id" class="env" placeholder="请选择环境">
					<el-option
					  v-for="item in env_list.results"
					  :key="item.id"
					  :label="item.name"
					  :value="item.id"
					/>
				</el-select>
			</el-form-item>
			<el-form-item label="Web执行器" label-width="100" v-if='case_info.type === 2'>
				<el-select  v-model="caseRunForm.web_executor_id" placeholder="请选择Web执行器" :teleported='false'  >
					<el-option v-for="(item, index) in this.web_executor_list" :label="item.name" :value="item.id" />
				</el-select>
			</el-form-item>
			<el-form-item label="App执行器" label-width="100" v-if='case_info.type === 3'>
				<el-select  v-model="caseRunForm.app_executor_id" placeholder="请选择APP设备" :teleported='false' >
					<el-option v-for="(item, index) in this.app_executor_list" :label="item.device_desc" :value="item.id" />
				</el-select>
			</el-form-item>
			<el-form-item label="用例执行次数" label-width="100">
				<el-input-number v-model="caseRunForm.run_times" :min="1" style="width: 100%;"/>
			</el-form-item>
			<el-form-item label="是否异步执行" label-width="100">
				<el-select v-model="caseRunForm.is_async" placeholder="请选择用例类型" >
					<el-option label='是' :value='true'/>
					<el-option  label='否' :value='false' />
				</el-select>
			</el-form-item>
	    </el-form>
	    <template #footer>
			<span class="dialog-footer">
				<el-button @click="runTimesVisible = false">取消</el-button>
				<el-button type="primary" @click="caseRun">执行</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog v-model="locustRunVisible"  width="480">
		<template #header>
			性能压测<el-tag style="margin-bottom: 5px; margin-left: 10px;">高并发用户数下优先下载压测工具利用分布式模式压测</el-tag>
		</template>
		<el-tabs type="card" v-model="tab_name">
			<el-tab-pane label="压测配置" name='config'>
				<el-form :model="caseForm" label-position='left'>
					<el-form-item label="执行环境" label-width="110">
						<el-select v-model="locustRunForm.env_id" class="env" placeholder="请选择环境">
							<el-option
							  v-for="item in env_list.results"
							  :key="item.id"
							  :label="item.name"
							  :value="item.id"
							/>
						</el-select>
					</el-form-item>
					<el-form-item label="并发用户数" label-width="110">
						<el-input-number v-model="locustRunForm.concurrent_users" :min="1" style="width: 100%;"/>
					</el-form-item>
					<el-form-item label="每秒启动用户数" label-width="110">
						<el-input-number v-model="locustRunForm.users_per_second" :min="1" style="width: 100%;"/>
					</el-form-item>
					<el-form-item label="压测时间/s" label-width="110">
						<el-input-number v-model="locustRunForm.durations" :min="1" style="width: 100%;"/>
					</el-form-item>
				</el-form>
			</el-tab-pane>
			<el-tab-pane label="压测工具下载" name='tool'>
				<el-button type="primary" style='width: 120px;' @click='downloadWindows'>Windows下载</el-button>
				<el-button type="primary" style='width: 120px;' @click='downloadLinux'>Linux下载</el-button>
				<el-button type='primary' style='width: 120px;' @click='downloadMacos'>MacOS下载</el-button>
			</el-tab-pane>
		</el-tabs>
	    <template #footer>
			<span class="dialog-footer" v-if='tab_name == "config"'>
				<el-button @click="locustRunVisible = false">取消</el-button>
				<el-button type="primary" @click="locustRun">执行</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog v-model="loadApiVisible" title="从接口同步请求数据" width="550" :z-index='9998' :append-to-body='true' destroy-on-close>
	    <el-checkbox-group v-model="loadTypeList">
	        <el-checkbox label="Headers" />
	        <el-checkbox label="Params" />
	        <el-checkbox label="Json" />
	        <el-checkbox label="Data"/>
			<el-select v-model="loadResponseIndex" placeholder="Response" :teleported='false'	 style="width: 130px; margin-left: 25px; margin-bottom: 15px;" size="small" clearable>
				<el-option v-for="(item, index) in this.one_step_obj.api_all.response" :label="`Response[${item.response_status}]`" :value="index" />
			</el-select>
	      </el-checkbox-group>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="loadApiVisible = false">取消</el-button>
	        <el-button @click="loadApi()">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-drawer v-model="chooseApiVisible" :with-header="false" direction='ttb' show-close :append-to-body='true'  :z-index='9998'  fullscreen='true' destroy-on-close size='90%'>
	    <ApiList :isCanChoose='true' v-model:chooseApiVisible='chooseApiVisible' @setApiData='setApiData'></ApiList>
	</el-drawer>
	<el-dialog v-model="choosePythonFuncVisible"   :show-close='show_close' :z-index='9998'  fullscreen='true' destroy-on-close>
	    <PythonFunctionList :isCanChoose='true' v-model:choosePythonFuncVisible='choosePythonFuncVisible' @setPythonFuncData='setPythonFuncData'></PythonFunctionList>
	</el-dialog>
	<el-drawer v-model="chooseStepVisible"  :with-header="false" direction='ttb' :append-to-body='true' show-close :z-index='9999'  fullscreen='true' destroy-on-close size='90%'>
	    <StepList :isCanChoose='true' v-model:chooseStepVisible='chooseStepVisible' @setStepData='setStepData'></StepList>
	</el-drawer>
	<el-drawer v-model="chooseComStepVisible"  :with-header="false" direction='ttb' show-close :z-index='9998'  fullscreen='true' destroy-on-close size='90%'>
	    <StepList :isCanChoose='true' :is_com='true' v-model:chooseComStepVisible='chooseComStepVisible' @setComStepData='setComStepData'></StepList>
	</el-drawer>
	<el-drawer v-model="chooseSeleniumVisible" :with-header="false" direction='ttb' show-close :z-index='9998'  fullscreen='true' destroy-on-close size='90%'>
	    <SeleniumList :isCanChoose='true' v-model:chooseSeleniumVisible='chooseSeleniumVisible' @setSeleniumData='setSeleniumData'></SeleniumList>
	</el-drawer>
	<el-drawer v-model="chooseAppiumVisible" :with-header="false" direction='ttb' show-close :z-index='9998'  fullscreen='true' destroy-on-close size='90%'>
	    <AppiumList :isCanChoose='true' v-model:chooseAppiumVisible='chooseAppiumVisible' @setAppiumData='setAppiumData'></AppiumList>
	</el-drawer>
	<el-drawer v-model="lookLogVisible"  direction="ttb"  :show-close='false' destroy-on-close size='95%'>
		<template #header="{ close, titleId, titleClass }">
			  <h4>测试历史</h4>
			  <el-radio-group v-model="run_result" @change='resultChange' :fill="fill_color" style="margin-right: 30px;">
				<el-badge :value="case_info.all_run_times" class="item" color='green'>
				    <el-radio-button :value="0" >全部</el-radio-button>
				</el-badge>
				<el-badge :value="case_info.all_success_times" class="item" color='green'>
					<el-radio-button :value="1" >成功</el-radio-button>
				</el-badge>
				<el-badge :value="case_info.all_fail_times" class="item" >
					<el-radio-button :value="2">失败</el-radio-button>
				</el-badge>
				<el-badge :value="case_info.all_error_times" class="item" >
					<el-radio-button :value="3">错误</el-radio-button>
				</el-badge>
			   </el-radio-group>
		      <!-- <el-text style="margin-left: 50px;">总执行次数 : {{ case_info.all_run_times }}</el-text>
		      <el-text style="margin-left: 20px;" type="success">执行成功次数 : {{ case_info.all_success_times }}</el-text>
		      <el-text style="margin-left: 20px;" type="danger">执行失败数 : {{ case_info.all_fail_times }}</el-text>
		      <el-text style="margin-right: 20px; margin-left: 20px;" type="danger">执行错误数 : {{ case_info.all_error_times }}</el-text>
			  <el-select v-model="run_result" placeholder="请选择执行结果" @change='resultChange' clearable style="width: 160px;">
			  	<el-option label='成功' :value="1" />
				<el-option label='失败' :value="2" />
				<el-option label='错误' :value="3" />
			  </el-select> -->
		</template>
		<div>
			<el-timeline v-for="(case_log, case_index) in case_logs.results" :key='case_log.id'>
			    <el-timeline-item center :timestamp="case_log.create_time" placement="top">
					<el-collapse v-model="caseActive" accordion>
			           <el-collapse-item :name='case_index'>
						   <template #title>
						       <el-text v-if="case_log.result_value === '成功'" type="success">【用例名称: {{ case_log.case_name }}】【用例执行人: {{ case_log.create_by_name }}】【用例执行环境: {{ case_log.env_name }}】【用例花费时间: {{case_log.time.toFixed(2)}}秒】【用例执行结果: {{case_log.result_value}}】</el-text>
						       <el-text v-if="case_log.result_value === '失败'" type="danger">【用例名称: {{ case_log.case_name }}】【用例执行人: {{ case_log.create_by_name }}】 【用例执行环境: {{ case_log.env_name }}】【用例花费时间: {{case_log.time.toFixed(2)}}秒】【用例执行结果: {{case_log.result_value}}】</el-text>
						       <el-text v-if="case_log.result_value === '错误'" type="danger">【用例名称: {{ case_log.case_name }}】【用例执行人: {{ case_log.create_by_name }}】 【用例执行环境: {{ case_log.env_name }}】【用例花费时间: {{case_log.time.toFixed(2)}}秒】【用例执行结果: {{case_log.result_value}}】</el-text>
						   </template>
						   <template v-for="(step_log, step_index) in case_log.logs" :key='step_index'>
							   <el-collapse v-model="stepActive" accordion>
							        <el-collapse-item :name='step_index'>
									   <template #title>
										   <el-text type="success">【{{ step_log.step_desc }}】</el-text>
									   </template>
									   <template v-for="(log_info, log_index) in step_log.logs" :key='log_index'>
										   <el-collapse v-model="logActive" accordion>
											  <el-collapse-item :title="log_info.title" :name='log_info.title'  v-if='log_info.hasOwnProperty("uri")'>
												  <template #title>
													   <el-text truncated v-if="log_info.title.includes('【INFO】')" type="success">{{ log_info.title }}</el-text>
													   <el-text truncated v-if="log_info.title.includes('【ERROR】')" type="danger">{{ log_info.title }}</el-text>
												  </template>
												  <el-image v-if='log_info.hasOwnProperty("uri")'
												       :src="log_info.uri"
												       :zoom-rate="1.2"
												       :max-scale="7"
												       :min-scale="0.2"
												       :preview-src-list="[log_info.uri]"
												       :initial-index="0"
												       fit="cover"
												     />
											  </el-collapse-item>
											  <el-collapse-item :title="log_info.title" :name='log_info.title' v-else>
												  <template #title>
													   <el-text truncated v-if="log_info.title.includes('【INFO】')" type="success">{{ log_info.title }}</el-text>
													   <el-text truncated v-if="log_info.title.includes('【ERROR】')" type="danger">{{ log_info.title }}</el-text>
												  </template>
												  <BodyEdit :bind_case_data='case_info.data.name' v-model='case_logs.results[case_index].logs[step_index].logs[log_index].value'></BodyEdit>
											  </el-collapse-item>
										   </el-collapse>
									   </template>
									</el-collapse-item>
								</el-collapse>
							</template>
			           </el-collapse-item>
					</el-collapse>
			    </el-timeline-item>
			</el-timeline>
			<div style="margin-left: 45px; margin-bottom: 25px; float: right;">
				<el-pagination
				  v-model:current-page="page_size_params.page"
				  v-model:page-size="page_size_params.size"
				  :page-sizes="[1, 3, 6, 9, 12]"
				  layout="total, sizes, prev, pager, next, jumper"
				  :total="case_logs.count"
				  @size-change="handleSizeChange"
				  @current-change="handleCurrentChange"
				/>
			</div>
		</div>
	</el-drawer>
	<el-drawer v-model="editDataVisible"  direction="ttb" size='90%' :show-close='false' :before-close="handleBeforeClose" destroy-on-close >
		<template #header="{ close, titleId, titleClass }">
			  <h4>添加数据集</h4>
		</template>
		<div>
			<CaseData :params_columns='case_info.data.name' :tableData='case_info.data.value' :step_index="one_step_obj.step_index"  :steps='case_info.step' :isApi="false" :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></CaseData>
		</div>
	</el-drawer>
	<el-dialog  v-model="editParamsVisible" title="设置用例变量" width="1100" :show-close='false'>
	    <CaseParams :bind_case_data='case_info.data.name' :tableData='case_info.params' :func_list='func_list' :bind_env_params='bind_env_params'></CaseParams>
		<template #footer>
			<span class="dialog-footer">
				<el-button type="primary" @click="updateCaseParams">确认</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-dialog  v-model="editStepParamsVisible" title="设置步骤变量" width="1100" :show-close='false'>
	    <StepParams :bind_case_data='case_info.data.name' :tableData='stepRowInfo.step_params' :step_index="stepRowInfo.step_index" :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params" :steps='case_info.step'></StepParams>
		<template #footer>
			<span class="dialog-footer">
				<el-button type="primary" @click="updateStepParams">确认</el-button>
			</span>
	    </template>
	</el-dialog>
	<el-drawer class='step' v-model="editStepDetailVisible" :with-header="false"  direction="rtl" :show-close='false' :append-to-body='true' :close-on-click-modal='false' size="calc(100vw)">
		<el-card>
			<el-link type="primary" >{{ title }}</el-link>
			<el-collapse v-model="activeNames" style="margin-top: 15px;" title="步骤" accordion ref="collapse">
				<el-form :disabled='stepView' :rules="stepRules" ref='stepRef' :model="one_step_obj" >
					<el-collapse-item title="局部变量" name="1"  v-if='one_step_obj.type !==StepType.Control'>
						<StepParams :bind_case_data='case_info.data.name' :tableData='one_step_obj.step_params' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params" ></StepParams>
					</el-collapse-item>
					<el-collapse-item title="前置步骤" name="2"  v-if='one_step_obj.type !==StepType.Control'>
						<BodyEdit :isShowBtn="true" :bind_case_data='case_info.data.name' v-model='one_step_obj.setup' lang='python' :is_function='false' height="300px" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></BodyEdit>
					</el-collapse-item>
					<span v-if='one_step_obj.type !==StepType.Control' style='paddding-top: 10px;font-size: 13px; line-height: 48px;'>基础信息</span>
					<el-icon v-if='one_step_obj.type !==StepType.Control' style='float: right; margin-top: 15px;margin-right: 10px; width: 13px; height: 13px'><ArrowDown /></el-icon>
					<el-divider v-if='one_step_obj.type !==StepType.Control' style='margin-top: 0px' ></el-divider>
					<div v-if='one_step_obj.type !==StepType.Control' style="margin-top: 25px;">
						<el-row :gutter="20" >
							<el-col :span="11">
								<el-form-item label="步骤名称" prop='desc' label-width="88px" >
									<FuncAndParams :value='one_step_obj.desc' :bind_case_data='case_info.data.name' :row='row' :step_index='one_step_obj.step_index' :steps='case_info.step' :bind_env_params='bind_env_params' :case_table_data='case_info.params' :func_list='func_list' @update:value="handleUpdateDesc(one_step_obj, $event)"></FuncAndParams>
									<!-- <el-input v-model="one_step_obj.desc"></el-input> -->
								</el-form-item>
							</el-col>
							<el-col :span="4"  style="padding-right: 0px;">
								<el-form-item label="步骤类型" prop='type'>
									<el-select v-model="one_step_obj.type" placeholder="请选择步骤类型" @change='actionChange' >
										     <el-option label="HTTP接口请求" :value="5"/>
											 <el-option v-if='case_info.type ===2' label="WEB自动化" :value="2"/>
											 <el-option v-if='case_info.type ===3' label="APP自动化" :value="7"/>
											 <el-option label="数据库操作" :value="8"/>
											 <el-option label="Python脚本" :value="4"/>
											 <el-option label="引用公共步骤" :value="3"/>
											 <el-option label="引用并创建新步骤" :value="6"/>
									</el-select>
									<!-- <el-button @click='setApiVisible' :icon="Link"  ></el-button> -->
								</el-form-item>
							</el-col>
							<el-col :span='1' style="padding-left: 0px;">
								<el-tooltip content="选择步骤关键字" >
									 <el-button  @click='actionChange' :icon="Pointer" v-if='one_step_obj.type && (one_step_obj.type != 4 && one_step_obj.type != 8)' ></el-button>
								</el-tooltip>
							</el-col>
							<el-col :span="4">
								<el-form-item prop='plant'>
									<template #label>
										<span>步骤所属产品</span>
										<el-tooltip placement="left" effect="light">
										  <template #content>
												<ul>
													<li>默认赋值为当前用例所属模块对应的产品</li>
													<li>步骤类型为Request时，调试时会在【环境管理-请求头列表-Header列表下取当前执行环境且当前用户创建的对应产品的唯一Header添加到该步骤】</li>
													<li>步骤类型为Request时，批跑时会在【环境管理-请求头列表-Header列表下取当前执行环境对应产品为批跑的唯一Header添加到该步骤】</li>
													<li>步骤类型为Request时，用例执行时会在【环境管理-服务列表-接口全局域名配置下取当前执行环境，当前所属服务，当前所属产品的域名匹配规则根据该步骤接口的URL去匹配到唯一域名地址】</li>
												</ul>
											</template>
										     <el-icon color='green' style="margin-top:9px; margin-left: 5px;"><InfoFilled /></el-icon>
										</el-tooltip>
									</template>
									<el-select v-model="one_step_obj.plant"  @change='getEnvServices'>
										<el-option v-for="plant in plant_list.results" :label='plant.name' :value="plant.id" />
									</el-select>
								</el-form-item>
							</el-col>
							<el-col :span="4">
								<el-form-item>
									<template #label>
										<span>步骤执行失败</span>
										<el-tooltip placement="left" effect="light">
										  <template #content>
												<ul>
													<li>当设置为步骤执行失败(包含断言错误和脚本错误)继续执行并忽略失败时, 会把当前的测试结果设置为成功并继续执行下一步</li>
												</ul>
											</template>
										     <el-icon color='green' style="margin-top:9px; margin-left: 5px;"><InfoFilled /></el-icon>
										</el-tooltip>
									</template>
									<el-select v-model="one_step_obj.fail_is_continue" >
										<el-option label='停止测试' :value="false" />
										<el-option label='继续执行并忽略失败' :value="true" />
									</el-select>
								</el-form-item>
							</el-col>
						</el-row>
						<el-row :gutter="20" v-if='one_step_obj.type === StepType.Request || one_step_obj.com_step_type === StepType.Request'>
							<el-col :span="6">
								<el-form-item label='所属服务'>
									<template #label>
										<el-tooltip placement="left" effect="light">
										  <template #content>
												<ul>
													<li>对应接口文档中的所属服务</li>
												</ul>
											</template>
										     <el-icon color='green' style="margin-top:9px; margin-right: 5px;"><InfoFilled /></el-icon>
										</el-tooltip>
										<span>所属服务</span>
									</template>
									<el-tooltip placement="left" effect="light">
									  <template #content>
											<ul>
												<li v-for='obj in envServiceList.results' v-if='envServiceList.results.length > 0'>{{ obj.env_name }}
													<ul>
													  <li v-for='rule_obj in obj.host_rules'>  {{ rule_obj.rule }}  &nbsp;-> &nbsp;  {{ rule_obj.host }} </li>
													</ul>
												</li>
												<li v-else style="color: red;">该步骤所属服务和所属产品还没添加接口全局域名配置规则，请在【环境管理-服务列表-接口全局域名配置列表下添加对应环境的域名匹配规则】</li>
											</ul>
										</template>
									    <el-select v-model="one_step_obj.api_service" @change='getEnvServices' disabled>
									    	<el-option v-for="service in service_list" :label='service.name' :value="service.id" />
									    </el-select>
									</el-tooltip>
									<!-- <el-input v-model="step.api_service" disabled></el-input> -->
								</el-form-item>
							</el-col>
							<el-col :span="12" style="padding-right: 0px;">
								<el-form-item>
									<template #label>
										<el-tooltip placement="left" effect="light">
										  <template #content>
												<ul>
													<li>接口实际请求地址前缀会被拼接上用例执行时所选环境在【环境管理-服务列表-接口域名配置】下该步骤所选服务和所选产品对应的唯一域名配置，在根据接口的路径匹配到对应的请求域名</li>
												</ul>
											</template>
										     <el-icon color='green' style="margin-top:9px; margin-right: 5px;"><InfoFilled /></el-icon>
										</el-tooltip>
										<span>请求方法/请求地址</span>
									</template>
									<el-tooltip placement="bottom" effect="light">
									  <template #content>
											<ul>
												<li v-for='obj in envServiceList.results' v-if='envServiceList.results.length > 0'>{{ obj.env_name }}
													<ul>
													  <li v-for='rule_obj in obj.host_rules'>  {{ rule_obj.rule }}  &nbsp;-> &nbsp;  {{ rule_obj.host }} </li>
													</ul>
												</li>
												<li v-else style="color: red;">该步骤所属服务和所属产品还没添加接口全局域名配置规则，请在【环境管理-服务列表-接口全局域名配置列表下添加对应环境的域名匹配规则】</li>
											</ul>
										</template>
									    <el-input v-model="one_step_obj.api_uri" disabled>
									    	  <template #prepend >
												  <el-tag v-if='one_step_obj.api_method ==="GET"' color='#409EFF'   size='large' effect='dark' >GET</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="POST"' size='large' color="#49CC90"   effect='dark'>POST</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="DELETE"' color="#F93E3E" size='large'  effect='dark'>DELETE</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="PUT"' color="#FCA130"  size='large' effect='dark'>PUT</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="PATCH"' color="#50E3C2"  size='large' effect='dark'>PATCH</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="HEAD"' color="#9012FE"  size='large' effect='dark'>HEAD</el-tag>
												  <el-tag v-if='one_step_obj.api_method ==="OPTIONS"' color="#2B6CB0" size='large' effect='dark'>OPTIONS</el-tag>
									    		<!-- <el-select v-model="one_step_obj.api_method" disabled style="width: 100px;">
									    			<el-option v-for="http_method in methods" :label='http_method' :value="http_method" />
									    		</el-select> -->
									    	  </template>
									    </el-input>
									</el-tooltip>
								</el-form-item>
							</el-col>
							<el-col :span="2" style="padding-left: 0px;">
								<el-tooltip content="从接口文档同步" >
									 <el-button  @click='setApiVisible' :icon="Link"  ></el-button>
								</el-tooltip>
							</el-col>
						</el-row>
					</div>
					<el-collapse-item title="请求参数" name="3"  v-if='one_step_obj.type ===StepType.Request|| one_step_obj.com_step_type === StepType.Request'>
						<el-tabs v-model='one_step_obj.step_active_tab'>
							<el-tab-pane  lazy='true' v-if='one_step_obj.type === StepType.Request || one_step_obj.com_step_type === StepType.Request' label="请求头" name='headers' >
								<el-row >
									<el-form-item>
										<template #label>
											<span>设置为公共请求头</span>
											<el-tooltip placement="left" effect="light">
											  <template #content>
													<ul>
														<li>开关开启后，在当前用例下该步骤之后的所有步骤的请求头都会带上该步骤请求头参数</li>
													</ul>
												</template>
												 <el-icon color='green' style="margin-top:9px; margin-left: 5px;"><InfoFilled /></el-icon>
											</el-tooltip>
										</template>
										<el-switch v-model="one_step_obj.common_headers" />
									</el-form-item>
								</el-row>
								<Header :bind_case_data='case_info.data.name' :tableData='one_step_obj.api_headers' :isApi="false" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Header>
							</el-tab-pane>
							<el-tab-pane lazy='true'  v-if='one_step_obj.type === StepType.Request || one_step_obj.com_step_type === StepType.Request' label="请求参数" name='params' >
								<Params :bind_case_data='case_info.data.name' :tableData='one_step_obj.api_params' :step_index="one_step_obj.step_index"  :steps='case_info.step' :isApi="false" :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Params>
							</el-tab-pane>
							<el-tab-pane label="请求体" name="body"  v-if='one_step_obj.type === StepType.Request || one_step_obj.com_step_type === StepType.Request'>
								<el-row>
									<el-radio-group v-model="one_step_obj.body_type" style="margin-top: -14px;">
										  <el-radio :value="1" size="large">Json</el-radio>
										  <el-radio :value="2" size="large">Form-data</el-radio>
									</el-radio-group>
									<el-form-item label="JSON根类型"  style='margin-bottom: 0px;' v-if='one_step_obj.body_type === 1' label-width="130px">
										<el-select v-model="one_step_obj.api_json_type" style='width: 150px; margin-bottom: 10px;'>
										   <el-option v-for="value in json_root_type" :label="value" :value="value" ></el-option>
										</el-select>
									</el-form-item>
								</el-row>
								<Data :bind_case_data='case_info.data.name' :tableData='one_step_obj.api_data' :isApi="false" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params" v-if='one_step_obj.body_type === 2'></Data>
								<Json :bind_case_data='case_info.data.name' :tableData='one_step_obj.api_json' :isApi="false" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params" v-if='one_step_obj.body_type === 1'></Json>
							</el-tab-pane>
						</el-tabs>
					</el-collapse-item>
					<el-collapse-item title="响应参数" name="4"  v-if='one_step_obj.type === StepType.Request || one_step_obj.com_step_type === StepType.Request'>
						<el-row >
							<el-form-item label="JSON根类型"  style="margin-bottom: 0px;">
								<el-select v-model="one_step_obj.api_response_type" style='width: 150px; margin-bottom: 16px'>
								   <el-option v-for="value in josn_root_type" :label="value" :value="value" ></el-option>
								</el-select>
							</el-form-item>
							<el-form-item label="响应超时时间" label-width="140px" tyle="margin-bottom: 0px;">
								<el-input-number v-model="one_step_obj.timeout" :step="1"  :precision="0" :min='1' style="width: 150px;"/>
							</el-form-item>
							<el-form-item label="是否开启JSON文档结构校验"  style="margin-bottom: 0px;" label-width="245px">
								<el-switch v-model="one_step_obj.is_check" style="margin-bottom: 20px;" />
							</el-form-item>
						</el-row>
						<Response :bind_case_data='case_info.data.name' :check_method='method' :tableData='one_step_obj.api_response'  :isApi="false" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Response>
					</el-collapse-item>
					<el-collapse-item title="步骤详情" name="5"  v-if='one_step_obj.type === StepType.Selenium || one_step_obj.com_step_type === StepType.Selenium'>
						<SeleniumFunc tag_name='Selenium' :bind_case_data='case_info.data.name' :func_params='one_step_obj.func_params' :seleniumFuncData='seleniumFuncData' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></SeleniumFunc>
					</el-collapse-item>
					<el-collapse-item title="步骤详情" name="0"  v-if='one_step_obj.type === StepType.Playwright || one_step_obj.com_step_type === StepType.Playwright'>
						<SeleniumFunc tag_name='Playwright' :bind_case_data='case_info.data.name' :func_params='one_step_obj.func_params' :seleniumFuncData='playwrightFuncData' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></SeleniumFunc>
					</el-collapse-item>
					<el-collapse-item title="步骤详情" name="6"  v-if='one_step_obj.type === StepType.Appium || one_step_obj.com_step_type === StepType.Appium'>
						<SeleniumFunc tag_name='Appium' :bind_case_data='case_info.data.name' :func_params='one_step_obj.func_params' :seleniumFuncData='appiumFuncData' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></SeleniumFunc>
					</el-collapse-item>
					<el-collapse-item title="步骤详情" name="7"  v-if='one_step_obj.type === StepType.PythonScript || one_step_obj.com_step_type === StepType.PythonScript'>
						<BodyEdit :isShowBtn="true" :bind_case_data='case_info.data.name' v-model='one_step_obj.script' lang='python' :is_function='false' height="300px" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></BodyEdit>
					</el-collapse-item>
					<el-collapse-item title="步骤详情" name="8"  v-if='one_step_obj.type === StepType.SQL || one_step_obj.com_step_type === StepType.SQL'>
						<el-row :gutter="20" >
							<el-col>
								<el-tooltip content='数据库名称' >
									<el-select v-model="one_step_obj.database_name" placeholder="请选择数据库" clearable  style='width: 200px; margin-right: 20px;'>
										<el-option v-for="db_obj in db_list.results" :label='db_obj.name' :value="db_obj.id" />
									</el-select>
								</el-tooltip>
								<el-tooltip content='SQL类型'>
									<el-select v-model="one_step_obj.keyword" style='width: 200px;' placeholder="请选择SQL类型">
									   <el-option label="SelectFetchone" value="SelectFetchone" ></el-option>
									   <el-option label="SelectFetchall" value="SelectFetchall" ></el-option>
									   <el-option label="Update" value="Update" ></el-option>
									   <el-option label="Delete" value="Delete" ></el-option>
									   <el-option label="Insert" value="Insert" ></el-option>
									   <el-option label="RedisGet" value="RedisGet" ></el-option>
									   <el-option label="RedisDelete" value="RedisDelete" ></el-option>
									</el-select>
								</el-tooltip>
							</el-col>
						</el-row>
						<BodyEdit :bind_case_data='case_info.data.name' v-model='one_step_obj.script' lang='sql' :is_function='false' height="300px" ></BodyEdit>
					</el-collapse-item>
					<el-collapse-item title="后置步骤" name="9"  v-if='one_step_obj.type !==StepType.Control'>
						<BodyEdit :isShowBtn="true" :bind_case_data='case_info.data.name' v-model='one_step_obj.teardown' lang='python' :is_function='false' height="300px" :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></BodyEdit>
					</el-collapse-item>
					<el-form-item label="步骤名称" prop='desc' label-width="120px" v-if='one_step_obj.type ===StepType.Control' style='margin-top: 20px'>
						<FuncAndParams :value='one_step_obj.desc' :bind_case_data='case_info.data.name' :row='row' :step_index='one_step_obj.step_index' :steps='case_info.step' :bind_env_params='bind_env_params' :case_table_data='case_info.params' :func_list='func_list' @update:value="handleUpdateDesc(one_step_obj, $event)"></FuncAndParams>
					</el-form-item>
					<el-form-item label="等待时间(秒)" prop='timeout' label-width="120px" v-if='one_step_obj.type ===StepType.Control && one_step_obj.keyword=== "5"'>
						<el-input-number v-model="one_step_obj.timeout" :step="1"   :min='0.1' :precision="1" style="width: 100%;"/>
					</el-form-item>
					<IfRun :bind_case_data='case_info.data.name' v-if='one_step_obj.type ===StepType.Control && one_step_obj.keyword === "1"' :tableData='one_step_obj.run_params' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :method='method' :case_params_data="case_info.params"></IfRun>
					<Loop :bind_case_data='case_info.data.name' v-if='one_step_obj.type ===StepType.Control && one_step_obj.keyword === "2"' :tableData='one_step_obj.loop' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Loop>
					<Until :bind_case_data='case_info.data.name' v-if='one_step_obj.type ===StepType.Control && one_step_obj.keyword === "3"' :tableData='one_step_obj.until' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :method='method' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Until>
					<el-collapse-item title="断言规则" name="10" v-if='one_step_obj.type !==StepType.Control'>
						<Check :bind_case_data='case_info.data.name' :tableData='one_step_obj.check' :step_index="one_step_obj.step_index"  :steps='case_info.step' :func_list='func_list' :method='method' :bind_env_params='bind_env_params' :case_params_data="case_info.params"></Check>
					</el-collapse-item>
				</el-form>
			</el-collapse>
		</el-card>
		
		<template #footer>
		    <div style="flex: auto">
			  <el-button type="primary" @click="()=>{this.editStepDetailVisible=false; this.getCase()}">取消</el-button>
		      <el-button v-if='!caseView && !stepView ' type="primary" @click="saveStepClose" :loading='loading'>保存</el-button>
		    </div>
		</template>
	</el-drawer>
	<el-card style='padding: 0px;'>
		<div class='edit_step'>
			<div class='action'>
				<el-tag type='success' effect="dark" style='margin-right: 5px;' v-for='obj in case_info.tag_name'>{{ obj['name'] }}</el-tag>
				<el-link type="primary" style="">{{ case_info.name}}</el-link>
				<el-button class='action_btn' type="primary" @click="()=>{this.$router.go(-1)}">返回</el-button>
				<el-button class='action_btn' type="primary" @click="look_logs">测试历史</el-button>
				<el-button class='action_btn' type="primary" @click="run" v-if='!caseView'>执行用例</el-button>
				<el-button class='action_btn' type="primary" @click="()=>{this.locustRunVisible = true}" v-if='!caseView && case_info.type === 5'>性能压测</el-button>
				<el-button class='action_btn' type="primary" @click='addStep' v-if='permission.has_add_permission'>添加测试步骤</el-button>
				<el-dropdown @command="controlCommand" class='action_btn' v-if='permission.has_add_permission' style="margin-top: 0px;">
					  <el-button  type="primary" v-if='permission.has_add_permission'>添加逻辑控制器</el-button>
					  <template #dropdown>
						<el-dropdown-menu>
						  <el-dropdown-item divided command="1">IF条件控制器</el-dropdown-item>
						  <el-dropdown-item divided command="2">For循环控制器</el-dropdown-item>
						  <el-dropdown-item divided command="3">While条件控制器</el-dropdown-item>
						  <el-dropdown-item  v-if='case_info.type === 5' divided command="4">事务控制器</el-dropdown-item>
						  <el-dropdown-item  divided command="5">等待时间控制器</el-dropdown-item>
						</el-dropdown-menu>
					  </template>
				</el-dropdown>
				<el-button v-if="permission.has_edit_permission" class='action_btn' type="primary" @click="editDataVisible= true">添加测试数据</el-button>
				<el-button v-if="permission.has_edit_permission" class='action_btn' type="primary" @click="editParamsVisible= true">设置用例变量</el-button>
			</div>
		</div>
		<div class='step_list'>
			<vxe-table
			   ref="tableRef"
			   header-align="center"
			   @cell-dblclick='editStep'
			   @row-dragend='rowdrageEnd'
			   :row-drag-config="{trigger: 'row', isCrossDrag: true, isSelfToChildDrag: false, isToChildDrag: true, isPeerDrag: true}"
			   :row-config="{drag: true, keyField: 'case_step_id'}"
			   :cell-config="{height: 45}"
			   show-overflow
			   :tree-config="treeConfig"
			   :data="case_info.step">
				<!-- <vxe-column field="id" title="序号" width="50" align="center" tree-node>
					<template #default='{ row }'>
						<span>{{ row.step_index + 1}}</span>
					 </template>
				 </vxe-column> -->
			     <vxe-column field="desc" title="步骤名称" min-width="300" align="left" tree-node>
					 <template #default='{ row }'>
					 	<el-tooltip effect="dark" :content="row.desc" placement="top-start">
					 		<el-link v-if='row.desc.length <= 30' type="primary" @click='editStepTwo(row)'>{{ row.step_index + 1 }}.  {{ row.desc }}</el-link>
					 		<el-link else type="primary" @click='editStepTwo(row)'>{{ row.step_index + 1}}.  {{ row.desc.slice(0, 30) }}...</el-link>
					 	</el-tooltip>
					 </template>
				 </vxe-column>
				 <vxe-column field="type_name" title="步骤类型" width="260" align="left" header-align="center">
				   <template #default="{ row }">
				      <el-tag v-if='row.type ===5' color='#3498DB'   effect='dark' >Request</el-tag>
					  <el-tag v-if='row.type ===5' color='#3498DB'   effect='dark' style='margin-left: 5px;'>{{ row.api_method}}</el-tag>
					  <!-- <el-tag  v-if='row.type ===5 ' effect='dark'  color='#3498DB' @click='jumpApi(row.keyword)' style='margin-left: 5px;'>
						  关联接口-{{ row.keyword }}
					  </el-tag> -->
					  <el-tag v-if='row.type ===2' color="#2ECC71"   effect='dark'>Selenium</el-tag>
					  <el-tag v-if='row.type ===2' color="#2ECC71"   effect='dark'style='margin-left: 5px;' >{{ row.keyword }}</el-tag>
					  <el-tag v-if='row.type ===4' color="#9B59B6"   effect='dark'>PythonScript</el-tag>
					  <el-tag v-if='row.type ===3' color="#E67E22"  effect='dark'>ComStep</el-tag>
					  <el-tag v-if='row.type ===3 && row.com_step_type === 7' color="#E67E22"  effect='dark' style='margin-left: 5px;'>Appium</el-tag>
					  <el-tag v-if='row.type ===3 && row.com_step_type === 7' color="#E67E22"  effect='dark'style='margin-left: 5px;'>{{ row.keyword }}</el-tag>
					  <el-tag v-if='row.type ===3 && row.com_step_type === 2' color="#E67E22"  effect='dark' style='margin-left: 5px;'>Selenium</el-tag>
					  <el-tag v-if='row.type ===3 && row.com_step_type === 2' color="#E67E22"  effect='dark'style='margin-left: 5px;'>{{ row.keyword }}</el-tag>
					  <el-tag v-if='row.type ===7' color="#009688"  effect='dark'>Appium</el-tag>
					  <el-tag v-if='row.type ===7' color="#009688"   effect='dark'style='margin-left: 5px;' >{{ row.keyword }}</el-tag>
					  <el-tag v-if='row.type ===8' color="#F1C40F"  effect='dark'>SQL</el-tag>
					  <el-tag v-if='row.type ===8' color="#F1C40F"  effect='dark' style='margin-left: 5px;' >{{ row.keyword }}</el-tag>
					  <!-- <el-tag v-if='row.type ===9 ' color="#1ABC9C"  effect='dark'>Control</el-tag> -->
					  <el-tag v-if='row.type ===9 && row.keyword === "1"' color="#1ABC9C"  effect='dark' style='margin-left: 5px;'>IF条件控制器</el-tag>
					  <el-tag v-if='row.type ===9 && row.keyword ==="2"' color="#1ABC9C " effect="dark" style='margin-left: 5px;'>FOR循环控制器</el-tag>
					  <el-tag v-if='row.type ===9 && row.keyword ==="3"' color="#1ABC9C " effect="dark" style='margin-left: 5px;'>WHILE控制器</el-tag>
					  <el-tag v-if='row.type ===9 && row.keyword ==="4"' color="#1ABC9C " effect="dark" style='margin-left: 5px;'>事务控制器</el-tag>
					  <el-tag v-if='row.type ===9 && row.keyword ==="5"' color="#1ABC9C " effect="dark" style='margin-left: 5px;'>等待时间控制器</el-tag>
				   </template>
				 </vxe-column>
			     <vxe-column field="is_run" title="是否执行" width="80" align="center">
			       <template #default="{ row }">
			         <el-switch v-model="row.is_run" @change='isRunChange(row, row.id)' :disabled="!permission.has_edit_permission"/>
			       </template>
			     </vxe-column>
				 <vxe-column field="plant_name" title="所属产品" width="100" align="center">
				 </vxe-column>
				 <vxe-column field="fail_is_continue" title="步骤失败" width="100" align="center">
					 <template #default="{ row, rowIndex }">
						 <span v-if='row.fail_is_continue === true'>继续执行</span>
						  <span v-if='row.fail_is_continue === false'>停止测试</span>
					 </template>
				 </vxe-column>
				 <vxe-column field="create_by_name" title="创建人" width="120" align="center"/>
				 <vxe-column field="update_by_name" title="更新人" width="120" align="center"/>
				 <vxe-column field="create_time" title="创建时间" width="160" align="center"/>
				 <vxe-column field="update_time" title="更新时间" width="160" align="center"/>
				 <vxe-column title="操作" :width='calcMinWidth'  header-align="center">
					  <template #default="{ row, rowIndex }">
						<el-tooltip content="查看步骤" >
							 <el-button type='success' v-if="permission.has_read_permission" :icon="View" @click="viewStep(row)" style="width: 36px; height: 24px;"></el-button>
						</el-tooltip> 
						<el-tooltip content="编辑步骤变量" v-if="permission.has_edit_permission">
							 <el-button type='warning' :icon="EditPen"  size="small" @click="editStepParams(row)" />
						</el-tooltip>
						<el-tooltip content="复制" v-if="permission.has_add_permission">
							<el-button type='primary' :icon="CopyDocument" size="small" @click="copyStep(row)" />
						</el-tooltip>
						<el-tooltip content="删除" v-if="permission.has_delete_permission">
							<el-button type='danger' :icon="Delete" size="small" @click="confimDeleteStep(row)" />
						</el-tooltip>
					  </template>
				 </vxe-column>
				 <!-- <vxe-column width="40" align="center" drag-sort/> -->
			   </vxe-table>
		</div>
	</el-card>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import {Delete, Edit, CopyDocument, EditPen, View, Link, Pointer, ArrowDown} from '@element-plus/icons-vue'
import ApiList from '../../components/ApiList.vue'
import PythonFunctionList from '../../components/PythonFunctionList.vue'
import FuncAndParams from '../../components/FuncAndParams.vue'
import StepList from '../../components/StepList.vue'
import SeleniumList from '../../components/SeleniumList.vue'
import AppiumList from '../../components/AppiumList.vue'
import BodyEdit from '../../components/BodyEdit.vue'
import PythonFunc from '../../components/PythonFunc.vue'
import SeleniumFunc from '../../components/SeleniumFunc.vue'
import Header from '../../components/Header.vue'
import Params from '../../components/Params.vue'
import CaseData from '../../components/CaseData.vue'
import SqlInsert from '../../components/SqlInsert.vue'
import Json from '../../components/Json.vue'
import Data from '../../components/Data.vue'
import CaseParams from '../../components/CaseParams.vue'
import StepParams from '../../components/StepParams.vue'
import Check from '../../components/Check.vue'
import Args from '../../components/Args.vue'
import IfRun from '../../components/IfRun.vue'
import Loop from '../../components/Loop.vue'
import Until from '../../components/Until.vue'
import Response from '../../components/Response.vue'
import * as common from '../../utils/common.js'

export default{
	setup() {
		return {
			Delete,
			EditPen,
			CopyDocument,
			View,
			Link,
			Pointer,
			ArrowDown
		}
	},
	data() {
		return {
			fill_color: 'green',
			activeNames: '',
			selenium_label: '',
			tab_name: 'config',
			name: '',
			caseView: false,
			stepView: false,
			json_root_type: ['object', 'array'],
			//用例信息
			case_info: {},
			db_list: [],
			caseRunForm:{
				env_id: '',
				case_id: '',
				run_times: 1,
				is_async: false,
				web_executor_id: '',
				app_executor_id: '',
				// header_id: '',
				// cooke_id: ''
			},
			locustRunForm:{
				env_id: '',
				case_id: '',
				users_per_second: 1,
				concurrent_users: 1,
				durations: 1,
				// is_async: false,
				// web_executor_id: '',
				// app_executor_id: '',
				// header_id: '',
				// cooke_id: ''
			},
			treeConfig: {
				transform: true,
				rowField: 'case_step_id',
				parentField: 'parent_id',
				expandAll: true,
				iconOpen: 'vxe-icon-square-minus',
				iconClose: 'vxe-icon-square-plus',
			},
			loading: false,
			runTimesVisible: false,
			locustRunVisible: false,
			web_executor_list: [],
			app_executor_list: [],
			run_result: 0,
			apiData: '',
			josn_root_type: ['object', 'array'],
			//用来存放系统函数
			func_list: [],
			caseActive: '',
			stepActive: '',
			logActive: '',
			bind_env_params: [],
			bind_case_params: [],
			bind_step_params: [],
			chooseApiVisible: false,
			choosePythonFuncVisible: false,
			chooseSeleniumVisible: false,
			chooseAppiumVisible: false,
			pythonFuncData: {},
			seleniumFuncData: {},
			appiumFuncData: {},
			chooseStepVisible: false,
			chooseComStepVisible: false,
			loadApiVisible: false,
			loadResponseIndex: 0,
			loadTypeList: ['Headers', "Params", 'Json'],
			permissions: [],
			permission: {},
			editParamsVisible: false,
			editDataVisible: false,
			editStepParamsVisible: false,
			stepRowInfo: {},
			editStepDetailVisible: false,
			lookLogVisible: false,
			single_step_tab: 'step_base_info',
			condition_tab: 'If',
			one_step_obj_tmp: {},
			one_step_obj: {
				id: 0,
				parent_id: null,
				step_index: '',
				step_active_tab: 'json',
				timeout: 7,
				project: 0,//所属项目
				database_name: '', //所属数据库
				desc: '', //步骤名称
				type: '', //步骤类型
				tmp_type: '',
				com_step_type: '',//步骤类型
				keyword: '',//步骤关键字
				is_run: true, //步骤是否执行
				is_check: false, //是否开启json文档校验
				common_headers: false, //步骤是否添加请求头
				fail_is_continue: false, //步骤失败是否重复执行
				api_all: '',//返回的api总数据
				api_service: '', //api所属服务
				plant: '',
				api_method: '', //api请求方法
				api_uri: '',//api请求网址
				api_headers: [], //api 请求头
				response_body_deal: '',
				data_body_deal: '', 
				json_body_deal: '',
				api_json: [], //api 请求体
				api_json_tree: [],
				api_json_type: 'object',
				api_data: [],//api 请求体 form-data
				body_type: 1,
				api_response: [], //api返回体
				api_response_tree: [],
				api_response_type: 'object',
				api_params: [],//api查询参数
				step_after: false,
				extract: [],//数据提取参数
				check: [],//断言参数
				run_params: [],//是否执行条件参数
				step_params: [],//步骤变量参数
				loop: [],//循环执行参数
				until: [],
				script: '',
				teardown: '',
				setup: '',
				func_params: [],//函数入参
			},
			title: '',
			stepRules:{
				desc: [{
					required: true,
					message: '请输入用例步骤名称',
					trigger: 'blur',
				}],
				timeout: [{
					required: true,
					message: '等待时间不能为空',
					trigger: 'blur',
				}],
				type: [{
					required: true,
					message: '请选择步骤类型',
					trigger: 'change',
				}],
				plant: [{
					required: true,
					message: '请选择所属产品',
					trigger: 'change',
				}],
			},
			page_size_params: {
				page: 1,
				size: 1,
			},
			env_list: [],
			envServiceList: [],
			method: [],
			case_logs: {},
			service_list: [],
			plant_list: [],
			StepType:{
				Request: 5,                  
				Selenium: 2, 
				Appium: 7,
				ComStep:3,         
				Step: 6,		
				PythonScript: 4,
				SQL: 8,
				Control: 9,
			},
		}
	},
	components: {
		BodyEdit,
		Header,
		Params,
		Json,
		Data,
		CaseParams,
		FuncAndParams,
		PythonFunctionList,
		PythonFunc,
		SeleniumFunc,
		Check,
		Args,
		IfRun,
		Loop,
		Until,
		Response,
		ApiList,
		StepList,
		SeleniumList,
		AppiumList,
		StepParams,
		CaseData,
		SqlInsert
	},
	computed:{
		...mapState(['projectInfo', 'env_id', 'user_id']),
		isWebUI() {
		  return this.case_info.type?.includes?.('WEB_UI') || false;
		},
		isAppUI() {
		  return this.case_info.type?.includes?.('APP_UI') || false;
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1; 
		  if (this.permission.has_add_permission) visibleButtons += 1;  // header中的新增按钮
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  
		  // 每个按钮约85px，加上一些边距
		  return Math.max(10, visibleButtons * 55);
		}
	},
	methods: {
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		controlCommand(command){
			this.stepView = false
			this.loading = false
			this.one_step_obj = {...this.one_step_obj_tmp}
			this.one_step_obj.type = this.StepType.Control
			this.single_step_tab = 'control'
			this.editStepDetailVisible = true
			this.one_step_obj.step_index = this.case_info.step.length - 1
			this.one_step_obj.plant = this.case_info.plant
			this.one_step_obj.com_step_type = this.StepType.Control
			if (command === '1'){
				this.one_step_obj.keyword = '1'
				// this.one_step_obj.desc = 'IF条件控制器'
				this.title = '新增IF条件控制器'
			}else if(command === '2'){
				this.one_step_obj.keyword = '2'
				// this.one_step_obj.desc = 'For循环控制器'
				this.title = '新增For循环控制器'
			}else if(command === '3'){
				this.one_step_obj.keyword = '3'
				// this.one_step_obj.desc = 'While条件控制器'
				this.title = '新增While条件控制器'
			}else if(command === '4'){
				this.one_step_obj.keyword = '4'
				// this.one_step_obj.desc = '事务控制器'
				this.title = '新增事务件控制器'
			}else if(command === '5'){
				this.one_step_obj.keyword = '5'
				this.title = '新增等待时间控制器'
			}
		},
		handleUpdateDesc(one_step_obj, newValue) {
		      one_step_obj.desc = newValue; // 更新父组件的数据
		},
		handleUpdateJson(one_step_obj, newValue) {
		      one_step_obj.json_body_deal = newValue; // 更新父组件的数据
		},
		handleUpdateData(one_step_obj, newValue) {
		      one_step_obj.data_body_deal = newValue; // 更新父组件的数据
		},
		handleUpdateResponse(one_step_obj, newValue) {
		      one_step_obj.response_body_deal = newValue; // 更新父组件的数据
		},
		resultChange(){
			if (this.run_result ===0 || this.run_result === 1){
				this.fill_color = 'green'
			}else{
				this.fill_color = 'rgb(245, 108, 108)'
			}
			this.getCaseLogs()
		},
		handleCurrentChange(){
			this.getCaseLogs()
		},
		handleSizeChange(){
			this.getCaseLogs()
		},
		editStepParams(row){
			this.editStepParamsVisible = true
			this.stepRowInfo = {...row}
		},
		setApiVisible(){
			this.getApi()
		},
		async getApi(){
			const response = await this.$api.getApi(this.one_step_obj.keyword)
			if (response.status === 200){
				this.setApiData(response.data.result)
			}
		},
		rowdrageEnd({ newRow, oldRow, dragPos, dragToChild, offsetIndex, $event }){
			if(dragToChild){
				if(newRow.type !== this.StepType.Control){
					ElMessage({message: '父级必须是逻辑控制器', type: 'error'})
					this.getCase()
					return 
				}
				if(newRow.keyword === '5'){
					ElMessage({message: '父级不能是等待时间控制器', type: 'error'})
					this.getCase()
					return 
				}
			}
			const data = this.$refs.tableRef.getTableData().fullData
			this.change_step_index({data: data})
		},
		addStep(){
			this.stepView = false
			this.loading = false
			this.editStepDetailVisible = true
			this.one_step_obj = {...this.one_step_obj_tmp}
			this.one_step_obj.step_index = this.case_info.step.length - 1
			this.single_step_tab = 'step_base_info'
			this.one_step_obj.step_active_tab = 'setup'
			this.one_step_obj.plant = this.case_info.plant
			this.title = '步骤名称 -> ' + this.one_step_obj.desc + '[ ID -> ' + this.one_step_obj.id +  ']'
		},
		loadApi(){
			this.one_step_obj.desc = this.one_step_obj.api_all.name
			if (this.loadTypeList.includes('Headers')){
				this.one_step_obj.api_headers = this.one_step_obj.api_all.headers
			}
			if (this.loadTypeList.includes('Params')){
				this.one_step_obj.api_params = this.one_step_obj.api_all.params
			}
			if (this.loadTypeList.includes('Json')){
				this.one_step_obj.api_json = this.one_step_obj.api_all.json
			}
			if (this.loadTypeList.includes('Data')){
				this.one_step_obj.api_data = this.one_step_obj.api_all.data
			}
			if (this.loadResponseIndex !== ''){
				this.one_step_obj.api_response = this.one_step_obj.api_all.response[this.loadResponseIndex].response_data
			}
			this.loadApiVisible = false
			
		},
		setApiData(apiData){
			this.apiData = apiData
			this.one_step_obj.keyword = apiData.id
			this.one_step_obj.api_all = JSON.parse(JSON.stringify(apiData))
			this.one_step_obj.api_method = apiData.method
			this.one_step_obj.api_uri = apiData.url
			this.one_step_obj.api_service = apiData.service
			this.loadApiVisible = true
			this.getEnvServices()
		},
		setPythonFuncData(data){
			this.pythonFuncData = {...data}
			this.one_step_obj.keyword = data.id
			this.one_step_obj.func_params = [...data.params]
			this.choosePythonFuncVisible = false
		},
		setSeleniumData(data){
			this.one_step_obj.keyword = data.name
			this.seleniumFuncData = {...data}
			this.one_step_obj.func_params = [...data.params]
			this.chooseSeleniumVisible = false
		},
		setAppiumData(data){
			this.one_step_obj.keyword = data.name
			this.appiumFuncData = {...data}
			this.one_step_obj.func_params = [...data.params]
			this.chooseAppiumVisible = false
		},
		setStepData(data){
			const case_id = data.case_info[0].id
			this.getStep(case_id, data.id, true)
			this.chooseStepVisible = false
		},
		setComStepData(data){
			console.log(data, 'data')
			const case_id = data.case_info[0].id
			this.getStep(case_id, data.id, false, true)
			this.chooseComStepVisible = false
			// this.single_step_tab = 'step_params_info'
		},
		actionChange(value){
			if (value === undefined){
				return 
				// this.one_step_obj.type = this.one_step_obj.tmp_type
			}else{
				this.one_step_obj.tmp_type = value
			}
			if (this.one_step_obj.type === this.StepType.Request){
				this.chooseApiVisible = true
				this.one_step_obj.step_active_tab = 'body'
				this.$refs.collapse.setActiveNames('3')
				this.one_step_obj.com_step_type = this.StepType.Request
				// this.getApi(step_key, index)
			}else if(this.one_step_obj.type === this.StepType.PythonScript){
				this.one_step_obj.step_active_tab = 'python_script'
				this.one_step_obj.com_step_type = this.StepType.PythonScript
				this.$refs.collapse.setActiveNames('7')
			}else if(this.one_step_obj.type === this.StepType.Selenium){
				this.one_step_obj.com_step_type = this.StepType.Selenium
				this.one_step_obj.step_active_tab = 'selenium_func'
				this.$refs.collapse.setActiveNames('5')
				this.chooseSeleniumVisible = true
			}else if(this.one_step_obj.type === this.StepType.Appium){
				this.one_step_obj.com_step_type = this.StepType.Appium
				this.one_step_obj.step_active_tab = 'appium_func'
				this.$refs.collapse.setActiveNames('6')
				this.chooseAppiumVisible = true
			}else if(this.one_step_obj.type === this.StepType.Step){
				this.chooseStepVisible = true
			}else if(this.one_step_obj.type === this.StepType.ComStep){
				this.chooseComStepVisible = true
			}else if(this.one_step_obj.type === this.StepType.SQL){
				this.one_step_obj.step_active_tab = 'sql'
				this.one_step_obj.com_step_type = this.StepType.SQL
				this.$refs.collapse.setActiveNames('8')
			}
		},
		run(){
			this.runTimesVisible = true
		},
		async caseRun(){
			if(this.case_info.type ===2 && this.caseRunForm.web_executor_id === ''){
					ElMessage({message: '请选择Web执行机', type: 'error'})
					return
			}else if(this.case_info.type===3 && this.caseRunForm.app_executor_id === ''){
					ElMessage({message: '请选择手机设备', type: 'error'})
					return
			}else if(!this.caseRunForm.env_id){
					ElMessage({message: '请选择执行环境', type: 'error'})
					return
			}
			this.runTimesVisible = false
			this.caseRunForm.case_id = this.$route.query.id
			const response = await this.$api.caseRun(this.caseRunForm)
			if (response.status === 200){
				ElMessage({message: "【" + this.case_info.name + '】' + '用例执行中，请稍后在测试历史中查看执行结果', type: 'success'})
				this.look_logs()
			}
		},
		async locustRun(){
			if(!this.locustRunForm.env_id){
				ElMessage({message: '请选择执行环境', type: 'error'})
				return
			}
			this.locustRunVisible = false
			this.locustRunForm.case_id = this.$route.query.id
			this.locustRunForm.project_id = this.projectInfo.id
			const response = await this.$api.locustRun(this.locustRunForm)
			if (response.status === 200){
				ElMessage({message: "【" + this.case_info.name + '】' + '用例压测中，请在报告管理中查看性能测试报告', type: 'success'})
				this.$router.push({path: '/report/locust/detail', query: {id: response.data.result.report_id}})
			}
		},
		downloadWindows(){
			window.open(this.$api.base_url + '/test/download/windows', '_blank')
			ElMessage({message:  '下载中', type: 'success'})
			
		},
		downloadLinux(){
			window.open(this.$api.base_url + '/test/download/linux', '_blank')
			ElMessage({message:  '下载中', type: 'success'})
			
		},
		downloadMacos(){
			window.open(this.$api.base_url + '/test/download/macos', '_blank')
			ElMessage({message:  '下载中', type: 'success'})
			
		},
		isRunChange(row, id){
			this.UpdateIsRun({id: id, is_run: row.is_run})
		},
		look_logs(){
			this.lookLogVisible = true
			this.caseActive = ''
			this.stepActive = ''
			this.logActive = ''
			this.getCaseLogs()
		},
		async getCaseLogs(){
			const query_data  = {case: this.$route.query.id}
			if (this.run_result != 0){
				query_data.result = this.run_result
			}
			const response = await this.$api.getCaseLogs(Object.assign(query_data, this.page_size_params))
			if (response.status === 200){
				this.case_logs = {...response.data}
			}
		},
		async getDbs(){
			const response = await this.$api.getDbs({project: this.projectInfo.id})
			if (response.status === 200){
				this.db_list = {...response.data}
			}
		},
		editStepTwo(row){
			this.stepView = false
			this.loading = false
			this.editStepDetailVisible = true
			this.single_step_tab = 'step_base_info'
			this.one_step_obj.step_index = row.step_index
			this.getStep(this.$route.query.id, row.id)
		},
		viewStep(row){
			this.stepView = true
			this.loading = false
			this.editStepDetailVisible = true
			this.one_step_obj.step_index = row.step_index
			this.getStep(this.$route.query.id, row.id)
		},
		editStep({row, column}){
			this.stepView = false
			this.loading = false
			this.single_step_tab = 'step_base_info'
			this.editStepDetailVisible = true
			this.getStep(this.$route.query.id, row.id)
		},
		copyStep(row){
			this.stepView = false
			this.loading = false
			this.editStepDetailVisible = true
			this.copyStepApi(row.id)
		},
		confimDeleteStep(row){
			ElMessageBox.confirm(
			    '删除该步骤后数据无法恢复,确定删除该步骤?',
			    '删除步骤',
			    {
			      confirmButtonText: '确定',
			      cancelButtonText: '取消',
			    }
			  )
			    .then(() => {
					console.log(row.children, 'data')
					if (row.children.length !== 0){
						ElMessage({
						  type: 'error',
						  message: '父节点不能删除',
						})
					}else{
						this.deleteStep(row)
					}
			    })
			    .catch(() => {
			      
			})
		},
		async deleteStep(row){
			const case_id = this.$route.query.id
			const response = await this.$api.deleteStep(`${case_id}_${row.id}_${row.step_index}`)
			if (response.status === 200){
				ElMessage({
				  type: 'success',
				  message: '删除成功',
				})
				this.getCase()
			}
		},
		remove_vxe_table_info(){
			this.one_step_obj.api_json_tree = JSON.parse(JSON.stringify(this.one_step_obj.api_json))
			this.one_step_obj.api_response_tree = JSON.parse(JSON.stringify(this.one_step_obj.api_response))
			for (let index = this.one_step_obj.api_json.length - 1; index >= 0; index--) {
			  delete this.one_step_obj.api_json[index].children
			  delete this.one_step_obj.api_json[index]._X_ROW_CHILD
			  delete this.one_step_obj.api_json[index]._X_ROW_KEY
			  if(this.one_step_obj.api_json_tree[index].parentId !== null){
				  this.one_step_obj.api_json_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.one_step_obj.api_json_tree)
			for (let index = this.one_step_obj.api_data.length - 1; index >= 0; index--) {
			  delete this.one_step_obj.api_data[index].children
			  delete this.one_step_obj.api_data[index]._X_ROW_CHILD
			  delete this.one_step_obj.api_data[index]._X_ROW_KEY
			}
			for (const index in this.one_step_obj.api_headers){
				delete this.one_step_obj.api_headers[index].children
				delete this.one_step_obj.api_headers[index]._X_ROW_CHILD
				delete this.one_step_obj.api_headers[index]._X_ROW_KEY
			}
			for (const index in this.one_step_obj.api_params){
				delete this.one_step_obj.api_params[index].children
				delete this.one_step_obj.api_params[index]._X_ROW_CHILD
				delete this.one_step_obj.api_params[index]._X_ROW_KEY
			}
			for (let index = this.one_step_obj.api_response.length - 1; index >= 0; index--) {
			  delete this.one_step_obj.api_response[index].children
			  delete this.one_step_obj.api_response[index]._X_ROW_CHILD
			  delete this.one_step_obj.api_response[index]._X_ROW_KEY
			  if(this.one_step_obj.api_response_tree[index].parentId !== null){
				  this.one_step_obj.api_response_tree.splice(index, 1)
			  }
			}
			this.delExtraInfo(this.one_step_obj.api_response_tree)
		},
		delExtraInfo(data){
		  for (let index = 0; index < data.length; index++) {
			delete data[index]._X_ROW_CHILD
			delete data[index]._X_ROW_KEY
			if (data[index].hasOwnProperty('children')) {
			  this.delExtraInfo(data[index].children);
			}else{
			  delete data[index].children
			}
		  }
		},
		saveStep(){
			if(!this.one_step_obj.keyword && this.one_step_obj.type != this.StepType.PythonScript ){
				ElMessage({message: "请选择步骤关键字", type: 'error'})
				return
			}
			if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "1" && common.hasEmptyValues(this.one_step_obj.run_params, ['andOr', 'method', 'exp_value', 'act_value'])){
				ElMessage({message: "请完善IF条件控制表格数据，所有字段必填", type: 'error'})
				return
			}
			if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "1" && this.one_step_obj.run_params.length === 0){
				ElMessage({message: "IF条件控制器不能为空", type: 'error'})
				return
			}
			if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "2" && this.one_step_obj.loop.length === 0){
				ElMessage({message: "FOR循环控制器不能为空", type: 'error'})
				return
			}
			if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "3" && this.one_step_obj.until.length === 0){
				ElMessage({message: "While条件控制器不能为空", type: 'error'})
				return
			}
			 if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "2" && common.hasEmptyValues(this.one_step_obj.loop, ['loop_times'])){
			 	ElMessage({message: "请完善FOR循环控制表格数据，所有字段必填", type: 'error'})
			 	return
			 } 
			 if(this.one_step_obj.type === this.StepType.Control && this.one_step_obj.keyword === "3" && common.hasEmptyValues(this.one_step_obj.until, ['andOr', 'method', 'exp_value', 'act_value', 'max_loop_times'])){
			 	ElMessage({message: "请完善While条件控制表格数据，所有字段必填", type: 'error'})
			 	return
			} 
			if(common.hasEmptyValues(this.one_step_obj.step_params, ['name', 'value'])){
				ElMessage({message: "请完善局部变量下中的参数名称和参数值", type: 'error'})
				return
			}else if(common.hasEmptyValues(this.one_step_obj.check, ['method', 'act_value', 'exp_value'])){
				ElMessage({message: "请完善断言规则中的表格数据，所有字段必填", type: 'error'})
				return
			}
			if (this.one_step_obj.type === this.StepType.ComStep){
				ElMessageBox.confirm(
				    '保存共用步骤后，其他关联该步骤的用例也会影响，确定保存该步骤?',
				    '保存测试步骤',
				    {
				      confirmButtonText: '确定',
				      cancelButtonText: '取消',
				    }
				  )
				    .then(() => {
						this.remove_vxe_table_info()
						if (this.one_step_obj.id === 0){
							this.CreateStep()
						}else{
							this.UpdateStep(this.one_step_obj.id, this.one_step_obj)
						}
				    })
				    .catch(() => {
				      
				})
			}else{
				this.remove_vxe_table_info()
				if (this.one_step_obj.id === 0){
					this.CreateStep()
				}else{
					this.UpdateStep(this.one_step_obj.id, this.one_step_obj)
				}
			}
			
		},
		saveStepClose(){
			this.saveStep()
		},
		async CreateStep(){
			this.$refs['stepRef'].validate(async (valid, fields)=>{
				if(valid){
					this.one_step_obj.project = this.projectInfo.id
					this.one_step_obj.case_id = this.$route.query.id
					const response = await this.$api.createStep(this.one_step_obj)
					if (response.status === 201){
						this.getCase()
						ElMessage({message: "保存成功", type: 'success'})
						this.editStepDetailVisible = false
						this.loading = true
					}
				}
			})
		},
		async UpdateStep(id, params){
			this.$refs['stepRef'].validate(async (valid, fields)=>{
				if(valid){
					const response = await this.$api.updateStep(`${this.$route.query.id}_${id}_${this.case_info.step.length - 1}`, params)
					if (response.status === 200){
						this.getCase()
						ElMessage({message: "保存成功", type: 'success'})
						this.editStepDetailVisible = false
						this.loading = true
					}
				}
			})
		},
		async UpdateIsRun(params){
			const response = await this.$api.update_is_run(params)
			if (response.status === 200){
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async change_step_index(params){
			const response = await this.$api.change_step_index(params)
			if (response.status === 200){
				this.getCase()
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async getCase(){
			const response = await this.$api.getCase(this.$route.query.id)
			if (response.status === 200){
				this.case_info = {...response.data.result}
				const $table = this.$refs.tableRef;
				this.$nextTick(() => {
				    if (this.$refs.tableRef) {
				      this.$refs.tableRef.setAllTreeExpand(true);
				    }
				});
			}
		},
		async getCheck(){
			const response = await this.$api.getCheck()
			if (response.status === 200){
				this.method = response.data.results
			}
		},
		async getStep(case_id, step_id, set_id_zero=false, is_com_step=false){
			const response = await this.$api.getStep(`${case_id}_${step_id}`)
			if (response.status === 200){
				this.one_step_obj = {...response.data.result}
				this.title = '步骤名称 -> ' + this.one_step_obj.desc + '[ ID -> ' + this.one_step_obj.id +  ']'
				if(this.one_step_obj.type === this.StepType.Selenium){
					this.getSeleniumKey(this.one_step_obj.keyword)
					this.$refs.collapse.setActiveNames('5')
				}else if(this.one_step_obj.type === this.StepType.Appium){
					this.getAppiumKey(this.one_step_obj.keyword)
					this.$refs.collapse.setActiveNames('6')
				}
				if(set_id_zero){
					this.one_step_obj.id = 0
					this.one_step_obj.type = this.one_step_obj.com_step_type
				}else if(is_com_step){
					const step_type = this.one_step_obj.com_step_type
					this.one_step_obj.type = this.StepType.ComStep
					this.one_step_obj.com_step_type = step_type
				}
				if (this.one_step_obj.api_service){
					this.getEnvServices()
					this.$refs.collapse.setActiveNames('3')
				}
			}
		},
		async copyStepApi(id){
			const response = await this.$api.getStep(`${this.$route.query.id}_${id}`)
			if (response.status === 200){
				this.one_step_obj = {...response.data.result}
				this.one_step_obj.id = 0
				this.one_step_obj.desc = this.one_step_obj.desc + '-副本'
			}
		},
		async getfuncs(){
			const response = await this.$api.getFuncs({project: this.projectInfo.id})
			if (response.status === 200){
				this.func_list = [...response.data.results]
			}
		},
		async updateCaseParams(){
			if(common.hasEmptyValues(this.case_info.params, ['name', 'value'])){
				ElMessage({message: "请完善表格数据中参数名称和参数值", type: 'error'})
				return 
			}
			const response = await this.$api.updateCase(this.$route.query.id, this.case_info)
			if (response.status === 200){
				this.editParamsVisible = false
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		handleBeforeClose(done) {
			if(common.hasEmptyValues(this.case_info.data.value, this.case_info.data.name)){
				ElMessage({message: "请完善表格数据，所有字段都必填", type: 'error'})
			}else if(this.hasDuplicateValues(this.case_info.data.value, '_name_')){
				ElMessage({message: "数据用例名称存在重复值", type: 'error'})
			}else{
				this.saveCaseData()
				done();
			}
		},
		hasDuplicateValues(array, key) {
		  if (!Array.isArray(array)) return false;
		  
		  const values = array.map(item => item[key]);
		  const uniqueValues = new Set(values);
		  
		  return uniqueValues.size !== values.length;
		},
		async saveCaseData(){
			const response = await this.$api.updateCase(this.$route.query.id, this.case_info)
			if (response.status === 200){
				this.editDataVisible = false
			}
		},
		async updateStepParams(){
			if(common.hasEmptyValues(this.stepRowInfo.step_params, ['name', 'value'])){
				ElMessage({message: "请完善表格数据中的参数名称和参数值", type: 'error'}) 
				return 
			}
			this.stepRowInfo.case = this.$route.query.id
			this.stepRowInfo.step = this.stepRowInfo.id
			const response = await this.$api.updateCaseSteps(this.stepRowInfo.case_step_id, this.stepRowInfo)
			if (response.status === 200){
				this.editStepParamsVisible = false
				ElMessage({message: "保存成功", type: 'success'})
			}
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = response.data.results
			}
		},
		async getEnvServices(){
			const response = await this.$api.getEnvServices({service: this.one_step_obj.api_service, plant: this.one_step_obj.plant})
			if (response.status === 200){
				this.envServiceList = {...response.data}
				if (this.envServiceList.results.length === 0){
					ElMessage({message: "该步骤所属服务和所属产品还没添加接口全局域名配置规则，请在【环境管理-服务列表-接口全局域名配置列表下添加对应环境的域名匹配规则】", type: 'warning'})
				}
			}
		},
		async getSeleniumKey(name){
			const response = await this.$api.getSeleniumKey(Object.assign({name: name, find_equal: 'true'}, this.page_size_params))
			if (response.status === 200){
				this.seleniumFuncData = {...response.data.results[0]}
			}
		},
		async getAppiumKey(name){
			const response = await this.$api.getAppiumKey(Object.assign({name: name, find_equal: 'true'}, this.page_size_params))
			if (response.status === 200){
				this.appiumFuncData = {...response.data.results[0]}
			}
		},
		async getPython(id){
			const response = await this.$api.getPython(id)
			if (response.status === 200){
				this.pythonFuncData = {...response.data.result}
			}
		},
		async getPars(){
			const response = await this.$api.getPars({project: this.projectInfo.id})
			if (response.status === 200){
				this.bind_env_params = [...response.data.results]
			}
		},
		async getWebExecutors(){
			//project: this.projectInfo.id, s
			const response = await this.$api.getWebExecutors({type: '1,2', status: 1})
			if (response.status === 200){
				this.web_executor_list = [...response.data.results]
			}
		},
		async getAppExecutors(){
			//project: this.projectInfo.id, s
			const response = await this.$api.getAppExecutors({status: 1})
			if (response.status === 200){
				this.app_executor_list = [...response.data.results]
			}
		},
		async getHeaders(){
			const response = await this.$api.getHeaders({project: this.projectInfo.id, create_by: this.user_id})
			if (response.status === 200){
				this.header_list = {...response.data}
			}
		},
		async getCookies(){
			const response = await this.$api.getCookies({project: this.projectInfo.id, create_by: this.user_id})
			if (response.status === 200){
				this.cookie_list = {...response.data}
			}
		},
		async getPlants(){
			const response = await this.$api.getPlants({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_list = {...response.data}
			}
		},
	},
	created(){
		this.permission =  JSON.parse(localStorage.getItem('caseListPermission'))
		if (this.permission.has_edit_permission || this.permission.has_add_permission){
			this.caseView = false
		}else{
			this.caseView = true
		}
		this.one_step_obj_tmp = {...this.one_step_obj}
		this.getDbs()
		this.getServices()
		this.getfuncs()
		this.getCase()
		this.getCheck()
		this.getPars()
		this.getWebExecutors()
		this.getAppExecutors()
		this.getPlants()
		this.getEnvs()
		// this.getHeaders()
		// this.getCookies()
	},
}

</script>

<style scoped>
	:deep(.el-drawer__header){
		margin-bottom: 0px; 
	}
	::v-deep .el-input-group__prepend{
		padding: 0px;
	}
	.edit_step{
		clear: both;
	}
	.step_list {
		clear: both;
	}
	.el-tag{
		border: none
	}
	.action_btn{
		float: right;
		margin-left: 15px;
		margin-bottom: 20px;
	}
</style>